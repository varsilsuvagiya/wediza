import "server-only";
import { sql, dbError } from "@/lib/db/sql";

/*
 * Read side of the Security Center. Callers authorise first (requireAdmin()); changes go through
 * the owner-only actions in ./actions.ts. The security tables come from migration
 * 20261211000001_security_step3.sql, which may not be applied everywhere yet: every read reports
 * a missing table as `missing` so the page can say so instead of crashing.
 */

export type GuardSettings = {
  guard_enabled: boolean;
  pages_per_minute: number;
  distinct_per_minute: number;
  distinct_per_10min: number;
  art_denied_per_10min: number;
  throttle_score: number;
  block_score: number;
  block_minutes: number;
  event_retention_days: number;
  updated_at: string;
};

export type IpBlock = { id: string; ip: string; source: "auto" | "admin"; reason: string; score: number | null; created_at: string; expires_at: string | null };
export type IpAllow = { ip: string; note: string | null; created_at: string };
export type SecurityEvent = {
  id: string;
  created_at: string;
  type: string;
  severity: "info" | "low" | "medium" | "high";
  ip: string | null;
  endpoint: string | null;
  design_key: string | null;
  reason: string | null;
  action: string | null;
  score: number | null;
  user_agent: string | null;
  false_positive: boolean;
  reviewed_at: string | null;
  total: number;
};

export type SecurityOverview = {
  settings: GuardSettings | null;
  counts: { high: number; medium: number; low: number; info: number; blocks_today: number };
  blocks: IpBlock[];
  allow: IpAllow[];
  events: SecurityEvent[];
  eventsTotal: number;
};

export const SEVERITIES = ["high", "medium", "low", "info"] as const;
export type Severity = (typeof SEVERITIES)[number];

export async function getSecurityOverview(opts: { severity?: Severity | "threats"; page: number; pageSize: number }): Promise<{ ok: true; data: SecurityOverview } | { ok: false; missing: boolean; error: string }> {
  const sev =
    opts.severity === "threats" ? sql`where severity in ('medium', 'high')` : opts.severity ? sql`where severity = ${opts.severity}` : sql``;
  try {
    const [[settings], [counts], blocks, allow, events] = await Promise.all([
      sql<GuardSettings[]>`
        select guard_enabled, pages_per_minute, distinct_per_minute, distinct_per_10min, art_denied_per_10min,
               throttle_score, block_score, block_minutes, event_retention_days, updated_at
          from security_settings where id`,
      sql<SecurityOverview["counts"][]>`
        select count(*) filter (where severity = 'high')::int as high,
               count(*) filter (where severity = 'medium')::int as medium,
               count(*) filter (where severity = 'low')::int as low,
               count(*) filter (where severity = 'info')::int as info,
               (select count(*)::int from ip_blocks where created_at > now() - interval '24 hours') as blocks_today
          from security_events where created_at > now() - interval '24 hours' and type <> 'admin_action'`,
      sql<IpBlock[]>`
        select id, ip, source, reason, score, created_at, expires_at from ip_blocks
         where released_at is null and (expires_at is null or expires_at > now())
         order by created_at desc limit 100`,
      sql<IpAllow[]>`select ip, note, created_at from ip_allow order by created_at desc limit 200`,
      sql<SecurityEvent[]>`
        select id, created_at, type, severity, ip, endpoint, design_key, reason, action, score, left(user_agent, 160) as user_agent,
               false_positive, reviewed_at, count(*) over()::int as total
          from security_events ${sev}
         order by created_at desc
         limit ${opts.pageSize} offset ${(opts.page - 1) * opts.pageSize}`,
    ]);
    return { ok: true, data: { settings: settings ?? null, counts, blocks: [...blocks], allow: [...allow], events: [...events], eventsTotal: events[0]?.total ?? 0 } };
  } catch (e) {
    const missing = (e as { code?: string }).code === "42P01"; // undefined_table
    return { ok: false, missing, error: dbError(e) };
  }
}
