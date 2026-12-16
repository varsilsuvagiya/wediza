import { NextResponse, type NextRequest } from "next/server";
import { sql } from "@/lib/db/sql";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { applyWebhook, type WebhookFacts } from "@/features/payments/logic";
import { syncOrder } from "@/features/payments/server";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { buildPaymentReceived } from "@/lib/email-templates";
import { formatPaise } from "@/lib/format";

type PaymentRow = Parameters<typeof applyWebhook>[0];

type Payload = {
  event: string;
  payload?: {
    payment_link?: { entity: { id: string; reference_id?: string; amount_paid?: number } };
    payment?: { entity: { id: string; amount: number; method?: string } };
    refund?: { entity: { id: string; payment_id: string; amount: number } };
  };
};

/**
 * Razorpay webhook. The ONLY place online payment status changes.
 * 1. Verify HMAC signature over the raw body.  2. Record the event (unique event id → idempotent).
 * 3. Apply to the matching payment row, recompute the order, advance the project.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 503 });

  const raw = await request.text();
  const valid = verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature"), secret);
  const eventId = request.headers.get("x-razorpay-event-id");
  let body: Payload;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  if (!valid) {
    // Logged for investigation, never processed.
    await sql`
      insert into payment_webhook_events (event_id, event_type, payload, signature_valid)
      values (${`invalid:${eventId ?? crypto.randomUUID()}:${Date.now()}`}, ${String(body.event ?? "unknown").slice(0, 100)}, ${sql.json(body as never)}, false)`.catch(() => {});
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  if (!eventId) return NextResponse.json({ error: "missing event id" }, { status: 400 });

  // Idempotency: the unique event_id means a retried delivery is acknowledged without reprocessing.
  try {
    await sql`
      insert into payment_webhook_events (event_id, event_type, payload, signature_valid)
      values (${eventId}, ${body.event}, ${sql.json(body as never)}, true)`;
  } catch {
    const [prev] = await sql<{ processed_at: string | null }[]>`select processed_at from payment_webhook_events where event_id = ${eventId}`;
    if (prev?.processed_at) return NextResponse.json({ ok: true, duplicate: true });
  }

  try {
    const result = await process_(body);
    await sql`update payment_webhook_events set processed_at = now(), error = ${result === "ok" ? null : result} where event_id = ${eventId}`;
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    await sql`update payment_webhook_events set error = ${msg} where event_id = ${eventId}`.catch(() => {});
    // 500 makes Razorpay retry later.
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  }
}

async function process_(body: Payload): Promise<string> {
  let facts: WebhookFacts;
  let lookup: { column: "razorpay_link_id" | "razorpay_payment_id"; value: string };

  if (body.event === "payment_link.paid" && body.payload?.payment_link && body.payload.payment) {
    facts = { event: "payment_link.paid", amount: body.payload.payment.entity.amount, paymentId: body.payload.payment.entity.id, method: body.payload.payment.entity.method };
    lookup = { column: "razorpay_link_id", value: body.payload.payment_link.entity.id };
  } else if ((body.event === "payment_link.expired" || body.event === "payment_link.cancelled") && body.payload?.payment_link) {
    facts = { event: body.event };
    lookup = { column: "razorpay_link_id", value: body.payload.payment_link.entity.id };
  } else if (body.event === "refund.processed" && body.payload?.refund) {
    facts = { event: "refund.processed", refundAmount: body.payload.refund.entity.amount };
    lookup = { column: "razorpay_payment_id", value: body.payload.refund.entity.payment_id };
  } else {
    return "ignored";
  }

  const [pay] = await sql<(PaymentRow & { order_id: string; wedding_id: string | null })[]>`
    select id, order_id, status::text as status, amount_paise, purpose::text as purpose, refunded_paise,
      (select o.wedding_id from orders o where o.id = payments.order_id) as wedding_id
    from payments
    where ${sql(lookup.column)} = ${lookup.value}`;
  if (!pay) return "unknown_payment";

  const update = applyWebhook(pay, facts);
  if ("noop" in update) return "noop";
  if ("error" in update) {
    await audit({ actorType: "webhook", action: "payment.amount_mismatch", entity: "payments", entityId: pay.id, diff: { event: body.event } });
    return update.error;
  }
  await sql`update payments set ${sql(update as Record<string, unknown>)} where id = ${pay.id}`;
  await audit({ actorType: "webhook", action: `payment.${update.status}`, entity: "payments", entityId: pay.id });
  await syncOrder(pay.order_id, update.status === "captured" ? `${pay.purpose === "advance" ? "Advance" : "Payment"} received online` : `Payment ${update.status}`);

  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (to && update.status === "captured") {
    await sendEmail({ to, template: "payment_received", ...buildPaymentReceived({ amount: formatPaise(pay.amount_paise), purpose: pay.purpose, weddingId: pay.wedding_id }) });
  }
  return "ok";
}
