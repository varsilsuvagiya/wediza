import "server-only";
import { createClient } from "@/lib/db/server";
import { statsSchema, type DashboardStats } from "./schema";

export type { DashboardStats };

export async function getDashboardStats(): Promise<{ ok: true; data: DashboardStats } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_dashboard_stats");
  if (error) return { ok: false, error: error.message };
  const parsed = statsSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: "Unexpected dashboard data shape." };
  return { ok: true, data: parsed.data };
}
