import "server-only";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { parseLogFilters, encodeCursor, type LogFilters } from "./filters";

/**
 * Read side of activity_logs. Every export calls requireAdmin() itself, so the data can't be
 * reached from a page or action that forgot to (the table has RLS on and no policies, and the
 * app's direct connection bypasses RLS, so this check is the access boundary).
 */

export type LogListRow = {
  id: number;
  created_at: string;
  level: "debug" | "info" | "warn" | "error";
  event: string;
  message: string | null;
  actor_type: string;
  actor_id: string | null;
  actor_name: string | null;
  entity_type: string | null;
  entity_id: string | null;
  request_id: string | null;
  route: string | null;
  duration_ms: number | null;
};

export type LogDetail = LogListRow & { ip: string | null; user_agent: string | null; meta: Record<string, unknown>; stack: string | null; digest: string | null };

const PAGE = 50;

export { parseLogFilters };

export async function listLogs(f: LogFilters): Promise<{ rows: LogListRow[]; next: string | null }> {
  await requireAdmin();
  const conds = [sql`true`];
  if (f.from) conds.push(sql`l.created_at >= ${f.from}`);
  if (f.to) conds.push(sql`l.created_at < ${f.to}`);
  if (f.levels.length) conds.push(sql`l.level = any(${f.levels})`);
  if (f.event) conds.push(f.event.endsWith("*") ? sql`l.event like ${f.event.slice(0, -1).replace(/[\\%_]/g, "\\$&") + "%"}` : sql`l.event = ${f.event}`);
  if (f.actor) conds.push(sql`l.actor_id = ${f.actor}`);
  if (f.actorType) conds.push(sql`l.actor_type = ${f.actorType}`);
  if (f.entityType) conds.push(sql`l.entity_type = ${f.entityType}`);
  if (f.entityId) conds.push(sql`l.entity_id = ${f.entityId}`);
  if (f.request) conds.push(sql`l.request_id = ${f.request}`);
  if (f.q) {
    const like = `%${f.q.replace(/[\\%_]/g, "\\$&")}%`;
    conds.push(sql`(l.event ilike ${like} or l.message ilike ${like})`);
  }
  if (f.cursor) conds.push(sql`(l.created_at, l.id) < (${f.cursor.at}::timestamptz, ${f.cursor.id}::bigint)`);
  const where = conds.reduce((a, c) => sql`${a} and ${c}`);

  const rows = await sql<LogListRow[]>`
    select l.id, l.created_at, l.level, l.event, l.message, l.actor_type, l.actor_id, a.display_name as actor_name,
           l.entity_type, l.entity_id, l.request_id, l.route, l.duration_ms
      from activity_logs l
      left join admin_users a on l.actor_type = 'admin' and a.user_id::text = l.actor_id
     where ${where}
     order by l.created_at desc, l.id desc
     limit ${PAGE + 1}`;
  const page = rows.slice(0, PAGE);
  const last = page[page.length - 1];
  return { rows: page, next: rows.length > PAGE && last ? encodeCursor(last.created_at, last.id) : null };
}

export async function getLog(id: number): Promise<LogDetail | null> {
  await requireAdmin();
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const [row] = await sql<LogDetail[]>`
    select l.*, a.display_name as actor_name
      from activity_logs l
      left join admin_users a on l.actor_type = 'admin' and a.user_id::text = l.actor_id
     where l.id = ${id}`;
  return row ?? null;
}

export type LogStats = {
  errors24h: number;
  errorsPrev24h: number;
  hourly: { hour: string; n: number }[];
  topFailing: { event: string; n: number; last: string }[];
  failedLogins: { created_at: string; ip: string | null; user_agent: string | null; request_id: string | null; id: number }[];
};

export async function logStats(): Promise<LogStats> {
  await requireAdmin();
  const now = Date.now();
  const d1 = new Date(now - 86_400_000).toISOString();
  const d2 = new Date(now - 2 * 86_400_000).toISOString();
  const d7 = new Date(now - 7 * 86_400_000).toISOString();
  const [[counts], hourly, topFailing, failedLogins] = await Promise.all([
    sql<{ errors24h: number; errorsPrev24h: number }[]>`
      select count(*) filter (where created_at >= ${d1})::int as "errors24h",
             count(*) filter (where created_at < ${d1})::int as "errorsPrev24h"
        from activity_logs where level = 'error' and created_at >= ${d2}`,
    sql<{ hour: string; n: number }[]>`
      select to_char(h, 'YYYY-MM-DD"T"HH24:00:00"Z"') as hour, coalesce(c.n, 0)::int as n
        from generate_series(date_trunc('hour', now() at time zone 'utc') - interval '23 hours', date_trunc('hour', now() at time zone 'utc'), interval '1 hour') h
        left join (select date_trunc('hour', created_at at time zone 'utc') as b, count(*) as n
                     from activity_logs where level = 'error' and created_at >= ${d1} group by 1) c on c.b = h
       order by h`,
    sql<{ event: string; n: number; last: string }[]>`
      select event, count(*)::int as n, max(created_at) as last
        from activity_logs where level in ('error', 'warn') and created_at >= ${d7} and event not like '%.rejected'
       group by event order by n desc limit 8`,
    sql<LogStats["failedLogins"]>`
      select id, created_at, ip, user_agent, request_id from activity_logs
       where event in ('admin.login_failed', 'admin.login_denied') and created_at >= ${d7}
       order by created_at desc limit 8`,
  ]);
  return { ...counts, hourly, topFailing, failedLogins };
}

export type HistoryRow = { id: string; created_at: string; event: string; actor_type: string; actor_name: string | null; meta: Record<string, unknown> | null; source: "log" | "audit" };

/**
 * "Who changed what, when" for records: info+ events from activity_logs plus the older audit_logs
 * entries written before activity_logs existed.
 */
export async function entityHistory(targets: { type: string; ids: string[] }[], limit = 60): Promise<HistoryRow[]> {
  await requireAdmin();
  const valid = targets.filter((t) => t.ids.length);
  if (!valid.length) return [];
  const lc = valid.map((t) => sql`(l.entity_type = ${t.type} and l.entity_id = any(${t.ids}))`).reduce((a, c) => sql`${a} or ${c}`);
  const ac = valid.map((t) => sql`(g.entity = ${t.type} and g.entity_id::text = any(${t.ids}))`).reduce((a, c) => sql`${a} or ${c}`);
  return sql<HistoryRow[]>`
    select * from (
      select l.id::text as id, l.created_at, l.event, l.actor_type, a.display_name as actor_name, l.meta, 'log' as source
        from activity_logs l left join admin_users a on l.actor_type = 'admin' and a.user_id::text = l.actor_id
       where (${lc}) and l.level in ('info', 'warn', 'error') and l.event not like 'action.%'
      union all
      select g.id::text, g.created_at, g.action, case g.actor_type::text when 'customer_token' then 'customer' when 'webhook' then 'system' else g.actor_type::text end,
             a.display_name, g.diff, 'audit'
        from audit_logs g left join admin_users a on a.user_id = g.actor_id
       where ${ac}
    ) h order by created_at desc limit ${limit}`;
}

/** Event names seen in the last 30 days, for the filter's suggestions. */
export async function knownEvents(): Promise<string[]> {
  await requireAdmin();
  const rows = await sql<{ event: string }[]>`
    select distinct event from activity_logs where created_at >= ${new Date(Date.now() - 30 * 86_400_000).toISOString()} order by event limit 300`;
  return rows.map((r) => r.event);
}
