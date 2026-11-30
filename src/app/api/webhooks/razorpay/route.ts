import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/db/service";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { applyWebhook, type WebhookFacts } from "@/features/payments/logic";
import { syncOrder } from "@/features/payments/server";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { formatPaise } from "@/lib/format";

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

  const db = createServiceClient();
  if (!valid) {
    // Logged for investigation, never processed.
    await db.from("payment_webhook_events").insert({ event_id: `invalid:${eventId ?? crypto.randomUUID()}:${Date.now()}`, event_type: String(body.event ?? "unknown").slice(0, 100), payload: body, signature_valid: false });
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  if (!eventId) return NextResponse.json({ error: "missing event id" }, { status: 400 });

  // Idempotency: the unique event_id means a retried delivery is acknowledged without reprocessing.
  const { error: dup } = await db.from("payment_webhook_events").insert({ event_id: eventId, event_type: body.event, payload: body, signature_valid: true });
  if (dup) {
    const { data: prev } = await db.from("payment_webhook_events").select("processed_at").eq("event_id", eventId).maybeSingle();
    if (prev?.processed_at) return NextResponse.json({ ok: true, duplicate: true });
  }

  try {
    const result = await process_(db, body);
    await db.from("payment_webhook_events").update({ processed_at: new Date().toISOString(), error: result === "ok" ? null : result }).eq("event_id", eventId);
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    await db.from("payment_webhook_events").update({ error: msg }).eq("event_id", eventId);
    // 500 makes Razorpay retry later.
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  }
}

async function process_(db: ReturnType<typeof createServiceClient>, body: Payload): Promise<string> {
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

  const { data: pay } = await db.from("payments").select("id, order_id, status, amount_paise, purpose, refunded_paise").eq(lookup.column, lookup.value).maybeSingle();
  if (!pay) return "unknown_payment";

  const update = applyWebhook(pay, facts);
  if ("noop" in update) return "noop";
  if ("error" in update) {
    await audit({ actorType: "webhook", action: "payment.amount_mismatch", entity: "payments", entityId: pay.id, diff: { event: body.event } });
    return update.error;
  }
  await db.from("payments").update(update).eq("id", pay.id);
  await audit({ actorType: "webhook", action: `payment.${update.status}`, entity: "payments", entityId: pay.id });
  await syncOrder(db, pay.order_id, update.status === "captured" ? `${pay.purpose === "advance" ? "Advance" : "Payment"} received online` : `Payment ${update.status}`);

  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (to && update.status === "captured") {
    await sendEmail({ to, template: "payment_received", subject: `Payment received: ${formatPaise(pay.amount_paise)}`, text: `A ${pay.purpose} payment of ${formatPaise(pay.amount_paise)} was received via Razorpay.` });
  }
  return "ok";
}
