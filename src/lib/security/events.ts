import { dbCall } from "./db";

export type SecurityEventInput = {
  type: string;
  severity: "info" | "low" | "medium" | "high";
  reason: string;
  action: string;
  requestId?: string | null;
  ip?: string | null;
  ipHash?: string | null;
  sessionRef?: string | null;
  endpoint?: string | null;
  userAgent?: string | null;
  designKey?: string | null;
  score?: number | null;
  meta?: Record<string, unknown>;
};

const recent = new Map<string, { at: number; suppressed: number }>();
const WINDOW = 30_000;

/**
 * Store one security event. A flood of identical events from one address (a scraper hammering a URL) is written once
 * per 30 seconds with the number of suppressed repeats, so the log cannot be used to fill the database.
 * Owner actions ("admin_action") are the audit trail and are never suppressed.
 * Never throws; a lost event is better than a failed request.
 */
export async function recordSecurityEvent(e: SecurityEventInput, now = Date.now()): Promise<void> {
  const k = `${e.type}:${e.ip ?? e.ipHash ?? "?"}`;
  const audited = e.type === "admin_action";
  const prev = audited ? undefined : recent.get(k);
  if (prev && now - prev.at < WINDOW) {
    prev.suppressed += 1;
    return;
  }
  const suppressed = prev?.suppressed ?? 0;
  if (!audited) {
    if (recent.size > 2000) recent.clear();
    recent.set(k, { at: now, suppressed: 0 });
  }
  const meta = JSON.stringify({ ...(e.meta ?? {}), ...(suppressed ? { suppressedRepeats: suppressed } : {}) });
  await dbCall((sql) => sql`
    insert into security_events (type, severity, request_id, ip, ip_hash, session_ref, endpoint, user_agent, design_key, reason, action, score, meta)
    values (${e.type}, ${e.severity}, ${e.requestId ?? null}, ${e.ip ?? null}, ${e.ipHash ?? null}, ${e.sessionRef ?? null},
      ${e.endpoint?.slice(0, 200) ?? null}, ${e.userAgent?.slice(0, 300) ?? null}, ${e.designKey?.slice(0, 120) ?? null},
      ${e.reason.slice(0, 300)}, ${e.action}, ${e.score ?? null}, ${meta}::jsonb)`, { timeoutMs: 1500 });
}

export function __clearEventDedupe() { recent.clear(); }
