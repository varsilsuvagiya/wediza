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
