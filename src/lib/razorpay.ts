import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.razorpay.com/v1";

export function razorpayConfigured(): boolean {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

async function call<T>(path: string, init: { method: "GET" | "POST"; body?: unknown }): Promise<T> {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Razorpay is not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).");
  const res = await fetch(`${API}${path}`, {
    method: init.method,
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, "Content-Type": "application/json" },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { description?: string } };
  if (!res.ok) throw new Error(`Razorpay: ${json.error?.description ?? res.status}`);
  return json;
}

export type PaymentLink = { id: string; short_url: string; status: string; amount: number; amount_paid: number; expire_by: number };

/** Create a hosted Razorpay Payment Link. `referenceId` is our payments.id (max 40 chars). */
export function createPaymentLink(input: {
  amountPaise: number;
  description: string;
  referenceId: string;
  customer: { name: string; contact?: string | null; email?: string | null };
  callbackUrl: string;
  expireBy: Date;
}): Promise<PaymentLink> {
  return call<PaymentLink>("/payment_links", {
    method: "POST",
    body: {
      amount: input.amountPaise,
      currency: "INR",
      accept_partial: false,
      description: input.description.slice(0, 2048),
      reference_id: input.referenceId,
      customer: { name: input.customer.name.slice(0, 100), ...(input.customer.contact ? { contact: input.customer.contact } : {}), ...(input.customer.email ? { email: input.customer.email } : {}) },
      notify: { sms: false, email: false }, // we share the link on WhatsApp ourselves
      reminder_enable: false,
      callback_url: input.callbackUrl,
      callback_method: "get",
      expire_by: Math.floor(input.expireBy.getTime() / 1000),
      notes: { payment_id: input.referenceId },
    },
  });
}

export function cancelPaymentLink(linkId: string): Promise<PaymentLink> {
  return call<PaymentLink>(`/payment_links/${encodeURIComponent(linkId)}/cancel`, { method: "POST" });
}

/**
 * Verify a webhook: X-Razorpay-Signature = hex HMAC-SHA256(raw body, webhook secret).
 * Must be computed over the exact raw bytes received.
 */
export function verifyWebhookSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
