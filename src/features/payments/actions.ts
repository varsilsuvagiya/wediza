"use server";

import { withLogging, diffRecords } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { site } from "@/lib/site";
import { cancelPaymentLink, createPaymentLink, razorpayConfigured } from "@/lib/razorpay";
import { quoteTotals } from "./logic";
import { setWeddingStatus, syncOrder } from "./server";

type Result = { ok?: boolean; error?: string; url?: string };
const uuid = z.string().uuid();
const paise = z.number().int().min(0).max(100_000_000);
const deliverableKinds = ["website", "pdf", "video", "qr", "animation"] as const;
const isUniqueViolation = (e: unknown) => (e as { code?: string } | null)?.code === "23505";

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

export const savePackage = withLogging("action.payments.savePackage", async function savePackage(id: string | null, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (id && !uuid.safeParse(id).success) return { error: "Invalid package." };
  const p = packageSchema.safeParse(input);
  if (!p.success) return { error: `${p.error.issues[0]?.path.join(".")}: ${p.error.issues[0]?.message}` };
  const d = p.data;
  let rowId: string;
  let before: Record<string, unknown> | undefined;
  try {
    if (id) [before] = await sql`select ${sql(Object.keys(d))} from packages where id = ${id}`;
    const [row] = id
      ? await sql<{ id: string }[]>`
          update packages set name = ${d.name}, slug = ${d.slug}, description = ${d.description}, price_paise = ${d.price_paise},
            advance_percent = ${d.advance_percent}, deliverables = ${d.deliverables}::deliverable_kind[], revisions_included = ${d.revisions_included},
            hosting_days = ${d.hosting_days}, features = ${sql.json(d.features as never)}, active = ${d.active}, sort_order = ${d.sort_order}
          where id = ${id}
          returning id`
      : await sql<{ id: string }[]>`
          insert into packages (name, slug, description, price_paise, advance_percent, deliverables, revisions_included, hosting_days, features, active, sort_order)
          values (${d.name}, ${d.slug}, ${d.description}, ${d.price_paise}, ${d.advance_percent}, ${d.deliverables}::deliverable_kind[],
            ${d.revisions_included}, ${d.hosting_days}, ${sql.json(d.features as never)}, ${d.active}, ${d.sort_order})
          returning id`;
    if (!row) return { error: "Package not found." };
    rowId = row.id;
  } catch (e) {
    return { error: isUniqueViolation(e) ? "That slug is already used." : dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: id ? "package.update" : "package.create", entity: "packages", entityId: rowId, diff: { changes: diffRecords(before, d as Record<string, unknown>, Object.keys(d)) } });
  revalidatePath("/admin/packages");
  return { ok: true };
});

const addonSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).max(60),
  description: z.string().trim().max(500).optional().default(""),
  price_paise: paise,
  active: z.boolean(),
  sort_order: z.number().int().min(0).max(1000),
});

export const saveAddon = withLogging("action.payments.saveAddon", async function saveAddon(id: string | null, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (id && !uuid.safeParse(id).success) return { error: "Invalid add-on." };
  const a = addonSchema.safeParse(input);
  if (!a.success) return { error: `${a.error.issues[0]?.path.join(".")}: ${a.error.issues[0]?.message}` };
  const d = a.data;
  try {
    if (id) {
      await sql`
        update addons set name = ${d.name}, slug = ${d.slug}, description = ${d.description}, price_paise = ${d.price_paise}, active = ${d.active}, sort_order = ${d.sort_order}
        where id = ${id}`;
    } else {
      await sql`
        insert into addons (name, slug, description, price_paise, active, sort_order)
        values (${d.name}, ${d.slug}, ${d.description}, ${d.price_paise}, ${d.active}, ${d.sort_order})`;
    }
  } catch (e) {
    return { error: isUniqueViolation(e) ? "That slug is already used." : dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: id ? "addon.update" : "addon.create", entity: "addons" });
  revalidatePath("/admin/packages");
  return { ok: true };
});

// ───────────── quotes ─────────────

const quoteSchema = z.object({
  package_id: uuid.nullable(),
  items: z.array(z.object({ addon_id: uuid.nullable(), description: z.string().trim().min(1).max(200), quantity: z.number().int().min(1).max(100), unit_price_paise: paise })).min(1).max(30),
  discount_paise: paise,
  advance_paise: paise,
  quote_note: z.string().trim().max(2000).optional(),
});

export const saveQuote = withLogging("action.payments.saveQuote", async function saveQuote(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const q = quoteSchema.safeParse(input);
  if (!q.success) return { error: `${q.error.issues[0]?.path.join(".")}: ${q.error.issues[0]?.message}` };
  const { subtotal, total } = quoteTotals({ items: q.data.items, discount_paise: q.data.discount_paise, advance_percent: 0 });
  if (q.data.advance_paise > total) return { error: "Advance can't exceed the total." };

  const [existing] = await sql<{ id: string }[]>`select id from orders where wedding_id = ${weddingId}`;
  const note = q.data.quote_note || null;
  let orderId: string;
  try {
    const [order] = existing
      ? await sql<{ id: string }[]>`
          update orders set package_id = ${q.data.package_id}, subtotal_paise = ${subtotal}, discount_paise = ${q.data.discount_paise},
            advance_paise = ${q.data.advance_paise}, quote_note = ${note}
          where id = ${existing.id}
          returning id`
      : await sql<{ id: string }[]>`
          insert into orders (wedding_id, package_id, subtotal_paise, discount_paise, advance_paise, quote_note, status)
          values (${weddingId}, ${q.data.package_id}, ${subtotal}, ${q.data.discount_paise}, ${q.data.advance_paise}, ${note}, 'quoted')
          returning id`;
    orderId = order.id;
  } catch (e) {
    return { error: dbError(e) };
  }

  try {
    await sql`delete from order_items where order_id = ${orderId}`;
    const items = q.data.items.map((i) => ({ order_id: orderId, addon_id: i.addon_id, description: i.description, quantity: i.quantity, unit_price_paise: i.unit_price_paise }));
    await sql`insert into order_items ${sql(items, "order_id", "addon_id", "description", "quantity", "unit_price_paise")}`;
  } catch (e) {
    return { error: dbError(e) };
  }
  if (q.data.package_id) await sql`update weddings set package_id = ${q.data.package_id} where id = ${weddingId}`;
  if (existing) await syncOrder(orderId, "Quote updated", admin.userId);

  await audit({ actorId: admin.userId, actorType: "admin", action: "quote.save", entity: "weddings", entityId: weddingId, diff: { total } });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
});

export const markQuoteSent = withLogging("action.payments.markQuoteSent", async function markQuoteSent(weddingId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const [order] = await sql<{ id: string; status: string }[]>`
    update orders set quote_sent_at = now() where wedding_id = ${weddingId} returning id, status::text as status`;
  if (!order) return { error: "Save a quote first." };
  if (order.status === "quoted") await sql`update orders set status = 'advance_due' where id = ${order.id}`;
  const [w] = await sql<{ status: string }[]>`select status::text as status from weddings where id = ${weddingId}`;
  if (w && ["new_inquiry", "form_sent", "details_received", "requirements_review"].includes(w.status)) {
    await setWeddingStatus(weddingId, "quotation_sent", "Quote sent", admin.userId);
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "quote.sent", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
});

// ───────────── payments ─────────────

const linkSchema = z.object({ purpose: z.enum(["advance", "balance", "custom"]), amount_paise: z.number().int().min(100).max(100_000_000), days: z.number().int().min(1).max(60) });

type LinkWedding = { code: string; groom_name: string | null; bride_name: string | null; customer: { full_name: string; phone: string | null; whatsapp: string | null; email: string | null } };

/** Create a Razorpay Payment Link. The payment row stays "created" until the webhook confirms it. */
export const createPaymentLinkAction = withLogging("action.payments.createPaymentLinkAction", async function createPaymentLinkAction(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  if (!razorpayConfigured()) return { error: "Razorpay keys are not set (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)." };
  const l = linkSchema.safeParse(input);
  if (!l.success) return { error: "Enter an amount of at least ₹1." };

  const [o] = await sql<{ id: string; wedding: LinkWedding }[]>`
    select o.id,
      json_build_object(
        'code', w.code, 'groom_name', w.groom_name, 'bride_name', w.bride_name,
        'customer', json_build_object('full_name', c.full_name, 'phone', c.phone, 'whatsapp', c.whatsapp, 'email', c.email)
      ) as wedding
    from orders o
    join weddings w on w.id = o.wedding_id
    join customers c on c.id = w.customer_id
    where o.wedding_id = ${weddingId}`;
  if (!o) return { error: "Save a quote first." };
  const w = o.wedding;

  let pay: { id: string; receipt_no: string | null };
  try {
    [pay] = await sql<{ id: string; receipt_no: string | null }[]>`
      insert into payments (order_id, purpose, amount_paise, status, recorded_by)
      values (${o.id}, ${l.data.purpose}::payment_purpose, ${l.data.amount_paise}, 'created', ${admin.userId})
      returning id, receipt_no`;
  } catch (e) {
    return { error: dbError(e) };
  }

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
    await sql`update payments set razorpay_link_id = ${link.id}, short_url = ${link.short_url}, link_expires_at = ${expireBy.toISOString()} where id = ${pay.id}`;
    await audit({ actorId: admin.userId, actorType: "admin", action: "payment.link", entity: "payments", entityId: pay.id });
    revalidatePath(`/admin/projects/${weddingId}/billing`);
    return { ok: true, url: link.short_url };
  } catch (e) {
    await sql`update payments set status = 'failed', note = ${e instanceof Error ? e.message.slice(0, 500) : "link failed"} where id = ${pay.id}`;
    return { error: e instanceof Error ? e.message : "Could not create payment link." };
  }
});

export const cancelPaymentLinkAction = withLogging("action.payments.cancelPaymentLinkAction", async function cancelPaymentLinkAction(weddingId: string, paymentId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(paymentId).success) return { error: "Invalid." };
  const [p] = await sql<{ razorpay_link_id: string | null; status: string }[]>`
    select razorpay_link_id, status::text as status from payments where id = ${paymentId}`;
  if (!p || p.status !== "created") return { error: "Only unpaid links can be cancelled." };
  try {
    if (p.razorpay_link_id) await cancelPaymentLink(p.razorpay_link_id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not cancel." };
  }
  await sql`update payments set status = 'failed', note = 'Link cancelled' where id = ${paymentId} and status = 'created'`;
  await audit({ actorId: admin.userId, actorType: "admin", action: "payment.cancel", entity: "payments", entityId: paymentId });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
});

const manualSchema = z.object({
  purpose: z.enum(["advance", "balance", "custom"]),
  amount_paise: z.number().int().min(100).max(100_000_000),
  method: z.enum(["cash", "bank_transfer", "upi_direct", "cheque", "other"]),
  paid_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().trim().max(500).optional(),
});

/** Record money received outside Razorpay (cash, direct UPI, bank transfer). Entered by the admin only. */
export const recordManualPayment = withLogging("action.payments.recordManualPayment", async function recordManualPayment(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const m = manualSchema.safeParse(input);
  if (!m.success) return { error: "Check the amount and date." };
  const [o] = await sql<{ id: string }[]>`select id from orders where wedding_id = ${weddingId}`;
  if (!o) return { error: "Save a quote first." };
  const paidAt = `${m.data.paid_on}T12:00:00+05:30`;
  let data: { id: string };
  try {
    [data] = await sql<{ id: string }[]>`
      insert into payments (order_id, purpose, amount_paise, status, method, paid_at, note, recorded_by)
      values (${o.id}, ${m.data.purpose}::payment_purpose, ${m.data.amount_paise}, 'captured', ${m.data.method}, ${paidAt}::timestamptz, ${m.data.note || null}, ${admin.userId})
      returning id`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await syncOrder(o.id, `${m.data.purpose === "advance" ? "Advance" : "Payment"} recorded (${m.data.method.replace("_", " ")})`, admin.userId);
  await audit({ actorId: admin.userId, actorType: "admin", action: "payment.manual", entity: "payments", entityId: data.id, diff: { amount: m.data.amount_paise, method: m.data.method } });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
});

/** Track a refund (issued in the Razorpay dashboard or by bank). Razorpay refunds also arrive via webhook. */
export const recordRefund = withLogging("action.payments.recordRefund", async function recordRefund(weddingId: string, paymentId: string, amountPaise: number): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(paymentId).success || !paise.safeParse(amountPaise).success || amountPaise < 100) return { error: "Invalid refund." };
  const [p] = await sql<{ order_id: string; amount_paise: number; refunded_paise: number; status: string }[]>`
    select order_id, amount_paise, refunded_paise, status::text as status from payments where id = ${paymentId}`;
  if (!p || !["captured", "partially_refunded"].includes(p.status)) return { error: "Only received payments can be refunded." };
  const refunded = Math.min(p.amount_paise, p.refunded_paise + amountPaise);
  const status = refunded >= p.amount_paise ? "refunded" : "partially_refunded";
  await sql`update payments set refunded_paise = ${refunded}, status = ${status}::payment_status where id = ${paymentId}`;
  await syncOrder(p.order_id, "Refund recorded", admin.userId);
  await audit({ actorId: admin.userId, actorType: "admin", action: "payment.refund", entity: "payments", entityId: paymentId, diff: { amount: amountPaise } });
  revalidatePath(`/admin/projects/${weddingId}/billing`);
  return { ok: true };
});

// ───────────── deliveries ─────────────

export const addDeliverable = withLogging("action.payments.addDeliverable", async function addDeliverable(weddingId: string, kind: string, url: string): Promise<Result> {
  const admin = await requireAdmin();
  const k = z.enum(deliverableKinds).safeParse(kind);
  const u = z.string().trim().url().startsWith("https://").max(1000).safeParse(url);
  if (!uuid.safeParse(weddingId).success || !k.success || !u.success) return { error: "Enter a valid https:// link." };
  try {
    await sql`
      insert into deliverables (wedding_id, kind, status, url, meta)
      values (${weddingId}, ${k.data}::deliverable_kind, 'ready', ${u.data}, ${sql.json({ external: true })})`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "deliverable.add", entity: "weddings", entityId: weddingId, diff: { kind } });
  revalidatePath("/admin/deliveries");
  return { ok: true };
});

export const setDelivered = withLogging("action.payments.setDelivered", async function setDelivered(deliverableId: string, delivered: boolean): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(deliverableId).success) return { error: "Invalid." };
  let data: { wedding_id: string } | undefined;
  try {
    [data] = await sql<{ wedding_id: string }[]>`
      update deliverables
      set status = ${delivered ? "delivered" : "ready"}::deliverable_status, delivered_at = ${delivered ? new Date().toISOString() : null}::timestamptz
      where id = ${deliverableId}
      returning wedding_id`;
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!data) return { error: "Deliverable not found." };
  await audit({ actorId: admin.userId, actorType: "admin", action: delivered ? "deliverable.delivered" : "deliverable.undelivered", entity: "weddings", entityId: data.wedding_id });
  revalidatePath("/admin/deliveries");
  return { ok: true };
});
