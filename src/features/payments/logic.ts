/** Pure money and webhook logic (unit-tested). All amounts in paise. */

export function quoteTotals(q: { items: { unit_price_paise: number; quantity: number }[]; discount_paise: number; advance_percent: number }) {
  const subtotal = q.items.reduce((s, i) => s + i.unit_price_paise * i.quantity, 0);
  const total = Math.max(0, subtotal - q.discount_paise);
  // Advance rounded down to whole rupees.
  const advance = Math.floor((total * q.advance_percent) / 100 / 100) * 100;
  return { subtotal, total, advance };
}

type PaymentState = { id: string; status: "created" | "authorized" | "captured" | "failed" | "refunded" | "partially_refunded"; amount_paise: number; purpose: "advance" | "balance" | "custom"; refunded_paise: number };

export type WebhookFacts =
  | { event: "payment_link.paid"; amount: number; paymentId: string; method?: string }
  | { event: "payment_link.expired" | "payment_link.cancelled" }
  | { event: "refund.processed"; refundAmount: number };

export type WebhookUpdate =
  | { status: PaymentState["status"]; razorpay_payment_id?: string; method?: string | null; paid_at?: string; refunded_paise?: number }
  | { noop: true }
  | { error: "amount_mismatch" };

/** Decide how a verified webhook changes one payment row. Idempotent: repeats are no-ops. */
export function applyWebhook(p: PaymentState, f: WebhookFacts, now = new Date()): WebhookUpdate {
  switch (f.event) {
    case "payment_link.paid":
      if (p.status === "captured" || p.status === "refunded" || p.status === "partially_refunded") return { noop: true };
      if (f.amount !== p.amount_paise) return { error: "amount_mismatch" };
      return { status: "captured", razorpay_payment_id: f.paymentId, method: f.method ?? null, paid_at: now.toISOString() };
    case "payment_link.expired":
    case "payment_link.cancelled":
      return p.status === "created" ? { status: "failed" } : { noop: true };
    case "refund.processed": {
      const refunded = Math.min(p.amount_paise, p.refunded_paise + f.refundAmount);
      return { status: refunded >= p.amount_paise ? "refunded" : "partially_refunded", refunded_paise: refunded };
    }
  }
}

/** Order status from what has been paid. */
export function orderStatus(o: { total_paise: number; advance_paise: number; paid_paise: number; refunded_all: boolean }): "quoted" | "advance_due" | "advance_paid" | "balance_due" | "paid" | "refunded" {
  if (o.refunded_all) return "refunded";
  if (o.total_paise > 0 && o.paid_paise >= o.total_paise) return "paid";
  if (o.paid_paise >= o.advance_paise && o.paid_paise > 0) return "advance_paid";
  return "advance_due";
}
