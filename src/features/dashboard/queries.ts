import "server-only";
import { sql, dbError } from "@/lib/db/sql";
import { statsSchema, type DashboardStats } from "./schema";

export type { DashboardStats };

export async function getDashboardStats(): Promise<{ ok: true; data: DashboardStats } | { ok: false; error: string }> {
  let data: unknown;
  try {
    [{ stats: data }] = await sql<{ stats: unknown }[]>`select admin_dashboard_stats() as stats`;
  } catch (e) {
    return { ok: false, error: dbError(e) };
  }
  const parsed = statsSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: "Unexpected dashboard data shape." };
  return { ok: true, data: parsed.data };
}

export type DashboardExtras = {
  recent: { id: string; code: string; bride_name: string | null; groom_name: string | null; status: string; updated_at: string }[];
  activity: { id: number; created_at: string; event: string; message: string | null; entity_type: string | null; entity_id: string | null }[];
  errors_24h: number;
  failed_payments_7d: number;
  failed_deliverables: number;
  /** Net received per month (IST), oldest first, only months with payments. */
  revenue_months: { month: string; paise: number }[];
};

/** Second overview query (one round-trip): recent work, admin activity, failures and the revenue trend. */
export async function getDashboardExtras(): Promise<{ ok: true; data: DashboardExtras } | { ok: false; error: string }> {
  try {
    const [{ x }] = await sql<{ x: DashboardExtras }[]>`
      select json_build_object(
        'recent', coalesce((select json_agg(r) from (
            select id, code, bride_name, groom_name, status::text as status, updated_at
              from weddings where deleted_at is null order by updated_at desc limit 6) r), '[]'),
        'activity', coalesce((select json_agg(a) from (
            select id, created_at, event, message, entity_type, entity_id
              from activity_logs
             where actor_type = 'admin' and level in ('info', 'warn') and event not like 'action.%'
             order by created_at desc limit 8) a), '[]'),
        'errors_24h', (select count(*) from activity_logs where level = 'error' and created_at > now() - interval '24 hours'),
        'failed_payments_7d', (select count(*) from payments where status = 'failed' and created_at > now() - interval '7 days'),
        'failed_deliverables', (select count(*) from deliverables where status = 'failed'),
        'revenue_months', coalesce((select json_agg(m order by m.month) from (
            select to_char(date_trunc('month', paid_at at time zone 'Asia/Kolkata'), 'YYYY-MM') as month,
                   sum(amount_paise - refunded_paise)::bigint as paise
              from payments
             where status in ('captured', 'partially_refunded', 'refunded')
               and paid_at >= (date_trunc('month', now() at time zone 'Asia/Kolkata') - interval '5 months') at time zone 'Asia/Kolkata'
             group by 1) m), '[]')
      ) as x`;
    return { ok: true, data: x };
  } catch (e) {
    return { ok: false, error: dbError(e) };
  }
}
