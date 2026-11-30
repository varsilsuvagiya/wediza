import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { applyWebhook, quoteTotals } from "@/features/payments/logic";

const secret = "whsec_test_123";
const body = JSON.stringify({ event: "payment_link.paid", payload: { payment_link: { entity: { id: "plink_1" } } } });
const sig = createHmac("sha256", secret).update(body).digest("hex");

describe("verifyWebhookSignature", () => {
  it("accepts the correct signature", () => expect(verifyWebhookSignature(body, sig, secret)).toBe(true));
  it("rejects tampered bodies, wrong secrets and malformed signatures", () => {
    expect(verifyWebhookSignature(body.replace("paid", "PAID"), sig, secret)).toBe(false);
    expect(verifyWebhookSignature(body, sig, "other")).toBe(false);
    expect(verifyWebhookSignature(body, null, secret)).toBe(false);
    expect(verifyWebhookSignature(body, "zz", secret)).toBe(false);
    expect(verifyWebhookSignature(body, (sig[0] === "0" ? "1" : "0") + sig.slice(1), secret)).toBe(false);
  });
});

describe("quoteTotals", () => {
  it("sums items, applies discount, computes advance", () => {
    const t = quoteTotals({ items: [{ unit_price_paise: 599900, quantity: 1 }, { unit_price_paise: 99900, quantity: 2 }], discount_paise: 50000, advance_percent: 50 });
    expect(t).toEqual({ subtotal: 799700, total: 749700, advance: 374800 });
  });
  it("never goes negative and rounds advance to whole rupees", () => {
    expect(quoteTotals({ items: [{ unit_price_paise: 10000, quantity: 1 }], discount_paise: 99999, advance_percent: 50 })).toEqual({ subtotal: 10000, total: 0, advance: 0 });
    expect(quoteTotals({ items: [{ unit_price_paise: 100100, quantity: 1 }], discount_paise: 0, advance_percent: 33 }).advance % 100).toBe(0);
  });
});

describe("applyWebhook", () => {
  const pay = { id: "p1", status: "created" as const, amount_paise: 299950, purpose: "advance" as const, refunded_paise: 0 };
  it("captures on payment_link.paid with matching amount", () => {
    const r = applyWebhook(pay, { event: "payment_link.paid", amount: 299950, paymentId: "pay_1", method: "upi" });
    expect(r).toMatchObject({ status: "captured", razorpay_payment_id: "pay_1", method: "upi" });
  });
  it("refuses amount mismatches", () => {
    expect(applyWebhook(pay, { event: "payment_link.paid", amount: 100, paymentId: "pay_1" })).toEqual({ error: "amount_mismatch" });
  });
  it("is idempotent for already captured payments", () => {
    expect(applyWebhook({ ...pay, status: "captured" }, { event: "payment_link.paid", amount: 299950, paymentId: "pay_1" })).toEqual({ noop: true });
  });
  it("tracks partial and full refunds", () => {
    const cap = { ...pay, status: "captured" as const };
    expect(applyWebhook(cap, { event: "refund.processed", refundAmount: 100000 })).toMatchObject({ status: "partially_refunded", refunded_paise: 100000 });
    expect(applyWebhook({ ...cap, refunded_paise: 100000 }, { event: "refund.processed", refundAmount: 199950 })).toMatchObject({ status: "refunded", refunded_paise: 299950 });
  });
  it("marks expired/cancelled links as failed only if unpaid", () => {
    expect(applyWebhook(pay, { event: "payment_link.expired" })).toMatchObject({ status: "failed" });
    expect(applyWebhook({ ...pay, status: "captured" }, { event: "payment_link.cancelled" })).toEqual({ noop: true });
  });
});
