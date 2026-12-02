import "server-only";
import { sql } from "@/lib/db/sql";
import { orderStatus } from "./logic";

/**
 * Recompute an order's status from its payments, and move the project forward when money lands.
 * Called after every payment change (webhook, manual entry, refund). `actor` is the admin, if any.
 */
export async function syncOrder(orderId: string, note: string, actor: string | null = null): Promise<void> {
  const [o] = await sql<{ id: string; wedding_id: string; total_paise: number; advance_paise: number; status: string }[]>`
    select id, wedding_id, total_paise, advance_paise, status from orders where id = ${orderId}`;
  if (!o) return;
  const pays = await sql<{ amount_paise: number; refunded_paise: number; status: string }[]>`
    select amount_paise, refunded_paise, status from payments where order_id = ${orderId}`;
  const settled = pays.filter((p) => ["captured", "partially_refunded", "refunded"].includes(p.status));
  const paid = settled.reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const refundedAll = settled.length > 0 && settled.every((p) => p.status === "refunded");
  const next = orderStatus({ total_paise: o.total_paise, advance_paise: o.advance_paise, paid_paise: paid, refunded_all: refundedAll });
  if (o.status === "cancelled") return;
  if (next !== o.status) await sql`update orders set status = ${next} where id = ${orderId}`;

  // Workflow: advance received → design starts; full payment after approval → generate/publish.
  const [w] = await sql<{ status: string }[]>`select status from weddings where id = ${o.wedding_id}`;
  if (!w) return;
  let target: string | null = null;
  if (next === "advance_paid" && ["new_inquiry", "form_sent", "details_received", "requirements_review", "quotation_sent", "advance_payment"].includes(w.status)) target = "design_in_progress";
  if (next === "paid" && ["final_approval", "remaining_payment"].includes(w.status)) target = "pdf_generation";
  if (next === "paid" && ["quotation_sent", "advance_payment", "requirements_review", "details_received"].includes(w.status)) target = "design_in_progress";
  if (target) await setWeddingStatus(o.wedding_id, target, note, actor);
}

/** Change a project's status through the DB function (records history with note and actor). */
export async function setWeddingStatus(weddingId: string, status: string, note: string | null, actor: string | null): Promise<void> {
  await sql`select set_wedding_status(${weddingId}, ${status}::wedding_status, ${note}, ${actor})`;
}
