import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { orderStatus } from "./logic";

/**
 * Recompute an order's status from its payments, and move the project forward when money lands.
 * Called after every payment change (webhook, manual entry, refund).
 */
export async function syncOrder(db: SupabaseClient, orderId: string, note: string): Promise<void> {
  const { data: o } = await db.from("orders").select("id, wedding_id, total_paise, advance_paise, status").eq("id", orderId).single();
  if (!o) return;
  const { data: pays } = await db.from("payments").select("amount_paise, refunded_paise, status").eq("order_id", orderId);
  const settled = (pays ?? []).filter((p) => ["captured", "partially_refunded", "refunded"].includes(p.status));
  const paid = settled.reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const refundedAll = settled.length > 0 && settled.every((p) => p.status === "refunded");
  const next = orderStatus({ total_paise: o.total_paise, advance_paise: o.advance_paise, paid_paise: paid, refunded_all: refundedAll });
  if (o.status === "cancelled") return;
  if (next !== o.status) await db.from("orders").update({ status: next }).eq("id", orderId);

  // Workflow: advance received → design starts; full payment after approval → generate/publish.
  const { data: w } = await db.from("weddings").select("status").eq("id", o.wedding_id).single();
  if (!w) return;
  let target: string | null = null;
  if (next === "advance_paid" && ["new_inquiry", "form_sent", "details_received", "requirements_review", "quotation_sent", "advance_payment"].includes(w.status)) target = "design_in_progress";
  if (next === "paid" && ["final_approval", "remaining_payment"].includes(w.status)) target = "pdf_generation";
  if (next === "paid" && ["quotation_sent", "advance_payment", "requirements_review", "details_received"].includes(w.status)) target = "design_in_progress";
  if (target) await db.rpc("set_wedding_status", { p_wedding_id: o.wedding_id, p_status: target, p_note: note });
}
