/** URL search params ⇄ log filters. Pure: shared by the page and tests. */

export const LEVEL_NAMES = ["debug", "info", "warn", "error"] as const;
export const ACTOR_TYPES = ["admin", "customer", "guest", "system"] as const;

export type LogFilters = {
  from: string | null;
  to: string | null;
  levels: string[];
  event: string | null;
  actor: string | null;
  actorType: string | null;
  entityType: string | null;
  entityId: string | null;
  request: string | null;
  q: string | null;
  cursor: { at: string; id: number } | null;
};

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || null;
const clip = (v: string | null, n: number) => (v ? v.slice(0, n) : null);

/** YYYY-MM-DD (IST day) → ISO instant; `end` gives the start of the next day. */
function istDay(v: string | null, end = false): string | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const t = Date.parse(`${v}T00:00:00+05:30`);
  if (Number.isNaN(t)) return null;
  return new Date(t + (end ? 86_400_000 : 0)).toISOString();
}

export function parseLogFilters(sp: SP): LogFilters {
  const lv = one(sp.level);
  const levels = lv ? lv.split(",").filter((l) => (LEVEL_NAMES as readonly string[]).includes(l)) : [];
  const at = one(sp.actorType);
  return {
    from: istDay(one(sp.from)),
    to: istDay(one(sp.to), true),
    levels,
    event: clip(one(sp.event)?.replace(/[^a-zA-Z0-9_.*]/g, "") || null, 120),
    actor: clip(one(sp.actor), 100),
    actorType: at && (ACTOR_TYPES as readonly string[]).includes(at) ? at : null,
    entityType: clip(one(sp.entityType), 60),
    entityId: clip(one(sp.entityId), 100),
    request: clip(one(sp.request), 100),
    q: clip(one(sp.q), 200),
    cursor: decodeCursor(one(sp.cursor)),
  };
}

export function encodeCursor(at: string, id: number): string {
  return `${new Date(at).getTime()}_${id}`;
}

export function decodeCursor(v: string | null): { at: string; id: number } | null {
  const m = v?.match(/^(\d{10,16})_(\d{1,18})$/);
  if (!m) return null;
  const id = Number(m[2]);
  if (!Number.isSafeInteger(id)) return null;
  return { at: new Date(Number(m[1])).toISOString(), id };
}

/** Build a /admin/logs URL keeping the given params. */
export function logsHref(params: Record<string, string | null | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  const s = q.toString();
  return `/admin/logs${s ? `?${s}` : ""}`;
}

/** One meta.changes entry as [before, after]. Redacted fields are stored as a single "[REDACTED]" string. */
export function changePair(v: unknown): [unknown, unknown] {
  return Array.isArray(v) && v.length === 2 ? [v[0], v[1]] : [v, v];
}
