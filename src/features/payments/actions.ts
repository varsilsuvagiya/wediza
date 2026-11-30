"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { audit } from "@/lib/audit";
import { site } from "@/lib/site";
import { cancelPaymentLink, createPaymentLink, razorpayConfigured } from "@/lib/razorpay";
import { quoteTotals } from "./logic";
import { syncOrder } from "./server";

type Result = { ok?: boolean; error?: string; url?: string };
const uuid = z.string().uuid();
const paise = z.number().int().min(0).max(100_000_000);
const deliverableKinds = ["website", "pdf", "video", "qr", "animation"] as const;

// ───────────── packages & add-ons ─────────────

const packageSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).max(60),
  description: z.string().trim().max(1000).optional().default(""),
  price_paise: paise,
  advance_percent: z.number().int().min(0).max(100),
  deliverables: z.array(z.enum(deliverableKinds)).min(1),
  revisions_included: z.number().int().min(0).max(50),
  hosting_days: z.number().int().positive().max(3650).nullable(),
  features: z.array(z.string().trim().min(1).max(120)).max(20),
  active: z.boolean(),
  sort_order: z.number().int().min(0).max(1000),
});

export async function savePackage(id: string | null, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (id && !uuid.safeParse(id).success) return { error: "Invalid package." };
  const p = packageSchema.safeParse(input);
  if (!p.success) return { error: `${p.error.issues[0]?.path.join(".")}: ${p.error.issues[0]?.message}` };
  const db = await createClient();
  const { data, error } = id ? await db.from("packages").update(p.data).eq("id", id).select("id").single() : await db.from("packages").insert(p.data).select("id").single();
  if (error) return { error: error.code === "23505" ? "That slug is already used." : error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: id ? "package.update" : "package.create", entity: "packages", entityId: data.id });
  revalidatePath("/admin/packages");
  return { ok: true };
}

const addonSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).max(60),
  description: z.string().trim().max(500).optional().default(""),
  price_paise: paise,
  active: z.boolean(),
  sort_order: z.number().int().min(0).max(1000),
});

export async function saveAddon(id: string | null, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (id && !uuid.safeParse(id).success) return { error: "Invalid add-on." };
  const a = addonSchema.safeParse(input);
  if (!a.success) return { error: `${a.error.issues[0]?.path.join(".")}: ${a.error.issues[0]?.message}` };
  const db = await createClient();
  const { error } = id ? await db.from("addons").update(a.data).eq("id", id) : await db.from("addons").insert(a.data);
  if (error) return { error: error.code === "23505" ? "That slug is already used." : error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: id ? "addon.update" : "addon.create", entity: "addons" });
  revalidatePath("/admin/packages");
  return { ok: true };
}

// ───────────── quotes ─────────────

const quoteSchema = z.object({
  package_id: uuid.nullable(),
  items: z.array(z.object({ addon_id: uuid.nullable(), description: z.string().trim().min(1).max(200), quantity: z.number().int().min(1).max(100), unit_price_paise: paise })).min(1).max(30),
  discount_paise: paise,
  advance_paise: paise,
  quote_note: z.string().trim().max(2000).optional(),
});

export async function saveQuote(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const q = quoteSchema.safeParse(input);
  if (!q.success) return { error: `${q.error.issues[0]?.path.join(".")}: ${q.error.issues[0]?.message}` };
  const { subtotal, total } = quoteTotals({ items: q.data.items, discount_paise: q.data.discount_paise, advance_percent: 0 });
  if (q.data.advance_paise > total) return { error: "Advance can't exceed the total." };

  const db = await createClient();
  const { data: existing } = await db.from("orders").select("id, status").eq("wedding_id", weddingId).maybeSingle();
  const row = { wedding_id: weddingId, package_id: q.data.package_id, subtotal_paise: subtotal, discount_paise: q.data.discount_paise, advance_paise: q.data.advance_paise, quote_note: q.data.quote_note || null };
  const { data: order, error } = existing ? await db.from("orders").update(row).eq("id", existing.id).select("id").single() : await db.from("orders").insert({ ...row, status: "quoted" }).select("id").single();
  if (error) return { error: error.message };

  await db.from("order_items").delete().eq("order_id", order.id);
  const { error: itemsErr } = await db.from("order_items").insert(q.data.items.map((i) => ({ ...i, order_id: order.id })));
  if (itemsErr) return { error: itemsErr.message };
  if (q.data.package_id) await db.from("weddings").update({ package_id: q.data.package_id }).eq("id", weddingId);
  if (existing) await syncOrder(db, order.id, "Quote updated");

  await audit({ actorId: admin.userId, actorType: "admin", action: "quote.save", entity: "weddings", entityId: weddingId, diff: { total } });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
}

export async function markQuoteSent(weddingId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const db = await createClient();
  const { data: order } = await db.from("orders").update({ quote_sent_at: new Date().toISOString() }).eq("wedding_id", weddingId).select("id, status").single();
  if (!order) return { error: "Save a quote first." };
  if (order.status === "quoted") await db.from("orders").update({ status: "advance_due" }).eq("id", order.id);
  const { data: w } = await db.from("weddings").select("status").eq("id", weddingId).single();
  if (w && ["new_inquiry", "form_sent", "details_received", "requirements_review"].includes(w.status)) {
    await db.rpc("set_wedding_status", { p_wedding_id: weddingId, p_status: "quotation_sent", p_note: "Quote sent" });
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "quote.sent", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
}

// ───────────── payments ─────────────

const linkSchema = z.object({ purpose: z.enum(["advance", "balance", "custom"]), amount_paise: z.number().int().min(100).max(100_000_000), days: z.number().int().min(1).max(60) });

/** Create a Razorpay Payment Link. The payment row stays "created" until the webhook confirms it. */
export async function createPaymentLinkAction(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  if (!razorpayConfigured()) return { error: "Razorpay keys are not set (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)." };
  const l = linkSchema.safeParse(input);
  if (!l.success) return { error: "Enter an amount of at least ₹1." };

  const db = await createClient();
  const { data: o } = await db
    .from("orders")
    .select("id, wedding:weddings(code, groom_name, bride_name, customer:customers(full_name, phone, whatsapp, email))")
    .eq("wedding_id", weddingId)
    .maybeSingle();
  if (!o) return { error: "Save a quote first." };
  const w = o.wedding as unknown as { code: string; groom_name: string | null; bride_name: string | null; customer: { full_name: string; phone: string | null; whatsapp: string | null; email: string | null } };

  const { data: pay, error } = await db.from("payments").insert({ order_id: o.id, purpose: l.data.purpose, amount_paise: l.data.amount_paise, status: "created", recorded_by: admin.userId }).select("id, receipt_no").single();
  if (error) return { error: error.message };

  try {
    const expireBy = new Date(Date.now() + l.data.days * 86_400_000);
    const couple = [w.groom_name, w.bride_name].filter(Boolean).join(" & ");
    const link = await createPaymentLink({
      amountPaise: l.data.amount_paise,
      description: `Wediza ${l.data.purpose === "advance" ? "advance" : l.data.purpose === "balance" ? "balance" : "payment"} · ${couple || w.code} (${pay.receipt_no})`,
      referenceId: pay.id.replace(/-/g, "").slice(0, 40),
      customer: { name: w.customer.full_name, contact: w.customer.whatsapp ?? w.customer.phone, email: w.customer.email },
      callbackUrl: `${site.url}/pay/thanks`,
      expireBy,
    });
    await db.from("payments").update({ razorpay_link_id: link.id, short_url: link.short_url, link_expires_at: expireBy.toISOString() }).eq("id", pay.id);
    await audit({ actorId: admin.userId, actorType: "admin", action: "payment.link", entity: "payments", entityId: pay.id });
    revalidatePath(`/admin/projects/${weddingId}/billing`);
    return { ok: true, url: link.short_url };
  } catch (e) {
    await db.from("payments").update({ status: "failed", note: e instanceof Error ? e.message.slice(0, 500) : "link failed" }).eq("id", pay.id);
    return { error: e instanceof Error ? e.message : "Could not create payment link." };
  }
}

export async function cancelPaymentLinkAction(weddingId: string, paymentId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(paymentId).success) return { error: "Invalid." };
  const db = await createClient();
  const { data: p } = await db.from("payments").select("razorpay_link_id, status").eq("id", paymentId).single();
  if (!p || p.status !== "created") return { error: "Only unpaid links can be cancelled." };
  try {
    if (p.razorpay_link_id) await cancelPaymentLink(p.razorpay_link_id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not cancel." };
  }
  await db.from("payments").update({ status: "failed", note: "Link cancelled" }).eq("id", paymentId).eq("status", "created");
  await audit({ actorId: admin.userId, actorType: "admin", action: "payment.cancel", entity: "payments", entityId: paymentId });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
}

const manualSchema = z.object({
  purpose: z.enum(["advance", "balance", "custom"]),
  amount_paise: z.number().int().min(100).max(100_000_000),
  method: z.enum(["cash", "bank_transfer", "upi_direct", "cheque", "other"]),
  paid_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().trim().max(500).optional(),
});

/** Record money received outside Razorpay (cash, direct UPI, bank transfer). Entered by the admin only. */
export async function recordManualPayment(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const m = manualSchema.safeParse(input);
  if (!m.success) return { error: "Check the amount and date." };
  const db = await createClient();
  const { data: o } = await db.from("orders").select("id").eq("wedding_id", weddingId).maybeSingle();
  if (!o) return { error: "Save a quote first." };
  const { data, error } = await db
    .from("payments")
    .insert({ order_id: o.id, purpose: m.data.purpose, amount_paise: m.data.amount_paise, status: "captured", method: m.data.method, paid_at: `${m.data.paid_on}T12:00:00+05:30`, note: m.data.note || null, recorded_by: admin.userId })
    .select("id")
    .single();
  if (error) return { error: error.message };
  await syncOrder(db, o.id, `${m.data.purpose === "advance" ? "Advance" : "Payment"} recorded (${m.data.method.replace("_", " ")})`);
  await audit({ actorId: admin.userId, actorType: "admin", action: "payment.manual", entity: "payments", entityId: data.id, diff: { amount: m.data.amount_paise, method: m.data.method } });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
}

/** Track a refund (issued in the Razorpay dashboard or by bank). Razorpay refunds also arrive via webhook. */
export async function recordRefund(weddingId: string, paymentId: string, amountPaise: number): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(paymentId).success || !paise.safeParse(amountPaise).success || amountPaise < 100) return { error: "Invalid refund." };
  const db = await createClient();
  const { data: p } = await db.from("payments").select("order_id, amount_paise, refunded_paise, status").eq("id", paymentId).single();
  if (!p || !["captured", "partially_refunded"].includes(p.status)) return { error: "Only received payments can be refunded." };
  const refunded = Math.min(p.amount_paise, p.refunded_paise + amountPaise);
  await db.from("payments").update({ refunded_paise: refunded, status: refunded >= p.amount_paise ? "refunded" : "partially_refunded" }).eq("id", paymentId);
  await syncOrder(db, p.order_id, "Refund recorded");
  await audit({ actorId: admin.userId, actorType: "admin", action: "payment.refund", entity: "payments", entityId: paymentId, diff: { amount: amountPaise } });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
}

// ───────────── deliveries ─────────────

export async function addDeliverable(weddingId: string, kind: string, url: string): Promise<Result> {
  const admin = await requireAdmin();
  const k = z.enum(deliverableKinds).safeParse(kind);
  const u = z.string().trim().url().startsWith("https://").max(1000).safeParse(url);
  if (!uuid.safeParse(weddingId).success || !k.success || !u.success) return { error: "Enter a valid https:// link." };
  const db = await createClient();
  const { error } = await db.from("deliverables").insert({ wedding_id: weddingId, kind: k.data, status: "ready", url: u.data, meta: { external: true } });
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "deliverable.add", entity: "weddings", entityId: weddingId, diff: { kind } });
  revalidatePath("/admin/deliveries");
  return { ok: true };
}

export async function setDelivered(deliverableId: string, delivered: boolean): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(deliverableId).success) return { error: "Invalid." };
  const db = await createClient();
  const { data, error } = await db
    .from("deliverables")
    .update({ status: delivered ? "delivered" : "ready", delivered_at: delivered ? new Date().toISOString() : null })
    .eq("id", deliverableId)
    .select("wedding_id")
    .single();
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: delivered ? "deliverable.delivered" : "deliverable.undelivered", entity: "weddings", entityId: data.wedding_id });
  revalidatePath("/admin/deliveries");
  return { ok: true };
}
