import "server-only";
import { after } from "next/server";
import { headers, cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { createHash, randomUUID } from "node:crypto";
import { createLogger, parseLevel, wrapWithLogging, type LogContext, type LoggerConfig, type LogRow } from "./core";
import { maybeAlertOnErrors } from "./alert";

export type { Level, LogOptions, ActorType, LogContext } from "./core";
export { diffRecords } from "./redact";

/**
 * Wediza's logger. Usage:
 *
 *   import { log } from "@/lib/log";
 *   log.info("order.update", { entity: { type: "orders", id }, meta: { changes } });
 *
 * Actor, request id, route, IP and user agent come from the request automatically.
 * Writes happen after the response (next/server `after()`), batched, and never throw.
 * See docs/logging.md.
 */

const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|monitor|uptime|pingdom|headless|lighthouse|curl|wget|python|axios|node-fetch|go-http-client/i;
const ADMIN_COOKIE = "wz_admin"; // same as src/lib/admin-session.ts

const isProd = process.env.NODE_ENV === "production";

function config(): LoggerConfig {
  const rate = Number(process.env.LOG_DEBUG_SAMPLE_RATE ?? (isProd ? 0.1 : 1));
  return {
    minLevel: parseLevel(process.env.LOG_LEVEL, isProd ? "info" : "debug"),
    debugSampleRate: Number.isFinite(rate) ? Math.min(1, Math.max(0, rate)) : 1,
    sink: process.env.LOG_DB === "off" || !process.env.DATABASE_URL ? async () => {} : dbSink,
    stdout: process.env.LOG_STDOUT === "off" ? () => {} : stdout,
    context: requestContext,
    schedule: (task) => after(task),
    fallback: (msg, err) => console.error(msg, err instanceof Error ? err.message : err),
    random: Math.random,
    now: () => new Date(),
  };
}

export const log = createLogger(config);

/**
 * Wrap a server action: logs `<event>.start` / `.ok` (debug, with duration), `.rejected` (warn, when the
 * action returns `{ error }`) and `.failed` (error, with stack) — then returns or rethrows unchanged.
 * redirect() and notFound() count as success.
 */
export function withLogging<A extends unknown[], R>(event: string, fn: (...args: A) => Promise<R>): (...args: A) => Promise<R> {
  return wrapWithLogging(log, event, fn, { isControlFlow });
}

function isControlFlow(e: unknown): boolean {
  try {
    unstable_rethrow(e);
    return false;
  } catch {
    return true;
  }
}

const COLUMNS = [
  "created_at", "level", "event", "message", "actor_type", "actor_id", "entity_type", "entity_id",
  "request_id", "route", "ip", "user_agent", "duration_ms", "meta", "stack", "digest",
] as const;

async function dbSink(rows: LogRow[]): Promise<void> {
  const { sql } = await import("@/lib/db/sql");
  const cols = COLUMNS.join(", ");
  await sql.unsafe(
    `insert into activity_logs (${cols}) select ${cols} from jsonb_populate_recordset(null::activity_logs, $1::jsonb)`,
    [JSON.stringify(rows)],
  );
  if (rows.some((r) => r.level === "error")) await maybeAlertOnErrors().catch(() => {});
}

function stdout(row: LogRow) {
  const line = JSON.stringify({ ...row, source: "wediza" });
  if (row.level === "error") console.error(line);
  else if (row.level === "warn") console.warn(line);
  else console.log(line);
}

/** Request context from headers set by src/proxy.ts. Throws outside a request (the core ignores that). */
async function requestContext(): Promise<LogContext> {
  const h = await headers();
  const ua = h.get("user-agent");
  const route = h.get("x-wz-path") ?? pathOf(h.get("referer"));
  const prefetch = h.get("next-router-prefetch") === "1" || /prefetch/i.test(h.get("purpose") ?? h.get("sec-purpose") ?? "");
  const ctx: LogContext = {
    requestId: h.get("x-request-id") ?? h.get("x-vercel-id") ?? randomUUID(),
    route,
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip"),
    userAgent: ua,
    lowValue: prefetch || !ua || BOT_UA.test(ua) || route === "/api/health",
    actorType: "guest",
    actorId: null,
  };
  const token = route?.match(/^\/(?:api\/)?[fp]\/([A-Za-z0-9_-]{16,})/)?.[1];
  if (token) {
    // Prefix of the token's sha256, which is how links are stored (token_hash): admins can match it.
    ctx.actorType = "customer";
    ctx.actorId = `tok_${createHash("sha256").update(token, "utf8").digest("hex").slice(0, 16)}`;
  } else if ((await cookies()).has(ADMIN_COOKIE)) {
    try {
      const { getAdmin } = await import("@/lib/auth");
      const admin = await getAdmin();
      if (admin) {
        ctx.actorType = "admin";
        ctx.actorId = admin.userId;
        ctx.lowValue = prefetch; // admins are never "bots"
      }
    } catch {}
  }
  return ctx;
}

function pathOf(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).pathname;
  } catch {
    return null;
  }
}
