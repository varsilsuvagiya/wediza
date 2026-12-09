/**
 * Logger engine with no Next.js or database dependency, so it can be unit-tested.
 * src/lib/log/index.ts wires it to Next (request context, after()) and Postgres.
 *
 * Contract: nothing exported here ever throws into the caller.
 */
import { redact, redactRoute, redactString, truncateIp } from "./redact";

export type Level = "debug" | "info" | "warn" | "error";
export type ActorType = "admin" | "customer" | "guest" | "system";

export const LEVELS: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

/** What the call site may pass. Everything else is picked up from the request. */
export type LogOptions = {
  entity?: { type: string; id?: string | null } | null;
  meta?: Record<string, unknown> | null;
  message?: string | null;
  error?: unknown;
  durationMs?: number | null;
  actor?: { type: ActorType; id?: string | null } | null;
};

/** Request context resolved by the host (Next): all optional. */
export type LogContext = {
  requestId?: string | null;
  route?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  actorType?: ActorType | null;
  actorId?: string | null;
  /** Prefetch, bot, health check: drop below-warn events for this request. */
  lowValue?: boolean;
};

export type LogRow = {
  created_at: string;
  level: Level;
  event: string;
  message: string | null;
  actor_type: ActorType;
  actor_id: string | null;
  entity_type: string | null;
  entity_id: string | null;
  request_id: string | null;
  route: string | null;
  ip: string | null;
  user_agent: string | null;
  duration_ms: number | null;
  meta: Record<string, unknown>;
  stack: string | null;
  digest: string | null;
};

export type Sink = (rows: LogRow[]) => Promise<void>;

export type LoggerConfig = {
  /** Minimum level written (LOG_LEVEL). */
  minLevel: Level;
  /** Fraction of debug events kept (production sampling). 1 = all. */
  debugSampleRate: number;
  /** Persistent store (Postgres). */
  sink: Sink;
  /** Structured line for stdout (Vercel logs). */
  stdout: (row: LogRow) => void;
  /** Resolve request context; may be async; failures are ignored. */
  context: () => LogContext | Promise<LogContext>;
  /** Run work after the response (Next after()); falls back to immediate. */
  schedule: (task: () => Promise<void>) => void;
  /** Last-resort error reporter for logger failures. */
  fallback: (msg: string, err: unknown) => void;
  random: () => number;
  now: () => Date;
};

const EVENT_RE = /^[a-z0-9_]+(\.[a-zA-Z0-9_]+)*$/;

export function parseLevel(v: string | undefined | null, dflt: Level): Level {
  const l = (v ?? "").toLowerCase();
  return l in LEVELS ? (l as Level) : dflt;
}

/** Message, stack and Next digest of any thrown value, redacted. */
export function describeError(err: unknown): { message: string; stack: string | null; digest: string | null; name: string | null } {
  try {
    if (err instanceof Error) {
      const digest = "digest" in err && err.digest != null ? String(err.digest) : null;
      const cause = (err as { cause?: unknown }).cause;
      const stack = err.stack ? redactString(err.stack).slice(0, 8000) : null;
      const msg = redactString(err.message || err.name).slice(0, 2000);
      return { message: cause instanceof Error ? `${msg} (cause: ${redactString(cause.message).slice(0, 500)})` : msg, stack, digest, name: err.name };
    }
    if (typeof err === "object" && err && "message" in err) return { message: redactString(String((err as { message: unknown }).message)).slice(0, 2000), stack: null, digest: null, name: null };
    return { message: redactString(String(err)).slice(0, 2000), stack: null, digest: null, name: null };
  } catch {
    return { message: "[unreadable error]", stack: null, digest: null, name: null };
  }
}

/** Build one redacted row. Exported for tests. */
export function buildRow(level: Level, event: string, opts: LogOptions, ctx: LogContext, now: Date): LogRow {
  const err = opts.error !== undefined ? describeError(opts.error) : null;
  const meta = (redact(opts.meta ?? {}) ?? {}) as Record<string, unknown>;
  if (err?.name && err.name !== "Error") meta.errorName = err.name;
  const actorType = opts.actor?.type ?? ctx.actorType ?? "guest";
  const actorId = opts.actor ? (opts.actor.id ?? null) : (ctx.actorId ?? null);
  return {
    created_at: now.toISOString(),
    level,
    event: EVENT_RE.test(event) ? event.slice(0, 120) : `invalid.${event.replace(/[^a-zA-Z0-9_.]/g, "_").slice(0, 100)}`,
    message: opts.message != null ? redactString(String(opts.message)).slice(0, 2000) : (err?.message ?? null),
    actor_type: actorType,
    actor_id: actorId ? String(actorId).slice(0, 100) : null,
    entity_type: opts.entity?.type?.slice(0, 60) ?? null,
    entity_id: opts.entity?.id != null ? redactString(String(opts.entity.id)).slice(0, 100) : null,
    request_id: ctx.requestId?.slice(0, 100) ?? null,
    route: redactRoute(ctx.route),
    ip: truncateIp(ctx.ip),
    user_agent: ctx.userAgent ? redactString(ctx.userAgent).slice(0, 300) : null,
    duration_ms: opts.durationMs != null && Number.isFinite(opts.durationMs) ? Math.max(0, Math.round(opts.durationMs)) : null,
    meta,
    stack: err?.stack ?? null,
    digest: err?.digest ?? null,
  };
}

export type Logger = {
  debug: (event: string, opts?: LogOptions) => void;
  info: (event: string, opts?: LogOptions) => void;
  warn: (event: string, opts?: LogOptions) => void;
  error: (event: string, opts?: LogOptions) => void;
  /** Write now and wait (for places with no after(), e.g. onRequestError). Never rejects. */
  write: (level: Level, event: string, opts?: LogOptions, ctx?: LogContext) => Promise<void>;
  /** Flush anything queued. Never rejects. */
  flush: () => Promise<void>;
};

export function createLogger(getConfig: () => LoggerConfig): Logger {
  let queue: LogRow[] = [];
  let pending: Promise<void> | null = null;

  function cfg(): LoggerConfig | null {
    try {
      return getConfig();
    } catch (e) {
      try {
        console.error("[log] config failed", e);
      } catch {}
      return null;
    }
  }

  function enabled(c: LoggerConfig, level: Level): boolean {
    if (LEVELS[level] < LEVELS[c.minLevel]) return false;
    if (level === "debug" && c.debugSampleRate < 1 && c.random() >= c.debugSampleRate) return false;
    return true;
  }

  /** Coalesce every row queued in the same tick into one insert. */
  function flush(): Promise<void> {
    if (pending) return pending;
    pending = (async () => {
      await Promise.resolve();
      await new Promise<void>((r) => setTimeout(r, 0));
      const c = cfg();
      while (queue.length) {
        const rows = queue.splice(0, 200);
        if (!c) continue;
        try {
          await c.sink(rows);
        } catch (e) {
          safeFallback(c, `[log] sink failed, ${rows.length} row(s) lost`, e);
        }
      }
    })()
      .catch(() => {})
      .finally(() => {
        pending = null;
      });
    return pending;
  }

  function emit(c: LoggerConfig, row: LogRow) {
    try {
      c.stdout(row);
    } catch {}
    queue.push(row);
    if (queue.length > 5000) queue = queue.slice(-5000); // never grow without bound if the sink is down
  }

  async function resolveContext(c: LoggerConfig): Promise<LogContext> {
    try {
      return (await c.context()) ?? {};
    } catch {
      return {};
    }
  }

  function log(level: Level, event: string, opts: LogOptions = {}) {
    try {
      const c = cfg();
      if (!c || !enabled(c, level)) return;
      const at = c.now();
      // Read request data now (headers() is not allowed inside after() in Server Components).
      const ctxP = resolveContext(c);
      const task = async () => {
        try {
          const ctx = await ctxP;
          if (ctx.lowValue && LEVELS[level] < LEVELS.warn && !isSecurityEvent(event) && opts.actor?.type !== "system") return; // cron/webhooks have non-browser UAs
          emit(c, buildRow(level, event, opts, ctx, at));
          await flush();
        } catch (e) {
          safeFallback(c, "[log] write failed", e);
        }
      };
      try {
        c.schedule(task);
      } catch {
        void task();
      }
    } catch (e) {
      try {
        console.error("[log] failed", e);
      } catch {}
    }
  }

  async function write(level: Level, event: string, opts: LogOptions = {}, ctx?: LogContext) {
    try {
      const c = cfg();
      if (!c || !enabled(c, level)) return;
      const context = ctx ?? (await resolveContext(c));
      emit(c, buildRow(level, event, opts, context, c.now()));
      await flush();
    } catch (e) {
      try {
        console.error("[log] write failed", e);
      } catch {}
    }
  }

  return {
    debug: (e, o) => log("debug", e, o),
    info: (e, o) => log("info", e, o),
    warn: (e, o) => log("warn", e, o),
    error: (e, o) => log("error", e, o),
    write,
    flush: () => flush().catch(() => {}),
  };
}

function safeFallback(c: LoggerConfig, msg: string, e: unknown) {
  try {
    c.fallback(msg, e);
  } catch {
    try {
      console.error(msg, e);
    } catch {}
  }
}

/**
 * Security-relevant events are kept even for bot/prefetch traffic: a scripted client
 * brute-forcing the admin login is exactly what must be recorded.
 */
export function isSecurityEvent(event: string): boolean {
  return /^admin\.(login|logout|password)/.test(event);
}

/** Marks an error as already logged so onRequestError does not record it twice. */
export const LOGGED = Symbol.for("wediza.log.logged");
export function markLogged(err: unknown) {
  try {
    if (err && typeof err === "object") Object.defineProperty(err, LOGGED, { value: true, enumerable: false });
  } catch {}
}
export function wasLogged(err: unknown): boolean {
  return !!(err && typeof err === "object" && (err as Record<symbol, unknown>)[LOGGED]);
}

/**
 * Wrap an async function (server action) so its start, success or failure and duration are logged.
 * Return values are passed through; errors are logged and rethrown unchanged.
 * `isControlFlow` identifies redirect()/notFound() throws, which count as success.
 * A returned `{ error: string }` (the app's ActionState convention) is logged as a warning.
 */
export function wrapWithLogging<A extends unknown[], R>(
  logger: Pick<Logger, "debug" | "warn" | "error">,
  event: string,
  fn: (...args: A) => Promise<R>,
  opts: { isControlFlow?: (e: unknown) => boolean; now?: () => number } = {},
): (...args: A) => Promise<R> {
  const now = opts.now ?? (() => performance.now());
  return async function logged(...args: A): Promise<R> {
    const t0 = now();
    logger.debug(`${event}.start`);
    try {
      const result = await fn(...args);
      const durationMs = now() - t0;
      const errMsg = returnedError(result);
      if (errMsg) logger.warn(`${event}.rejected`, { message: errMsg, durationMs, meta: fieldErrorKeys(result) });
      else logger.debug(`${event}.ok`, { durationMs });
      return result;
    } catch (e) {
      const durationMs = now() - t0;
      let control = false;
      try {
        control = opts.isControlFlow?.(e) ?? false;
      } catch {}
      if (control) logger.debug(`${event}.ok`, { durationMs, meta: { redirect: true } });
      else if (!wasLogged(e)) {
        logger.error(`${event}.failed`, { error: e, durationMs });
        markLogged(e);
      }
      throw e;
    }
  };
}

function returnedError(r: unknown): string | null {
  if (r && typeof r === "object" && "error" in r) {
    const e = (r as { error: unknown }).error;
    if (typeof e === "string" && e) return e;
  }
  return null;
}

function fieldErrorKeys(r: unknown): Record<string, unknown> | undefined {
  if (r && typeof r === "object" && "fieldErrors" in r) {
    const f = (r as { fieldErrors: unknown }).fieldErrors;
    if (f && typeof f === "object") return { fields: Object.keys(f) };
  }
  return undefined;
}
