"use server";

import { log, withLogging } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql, dbError } from "@/lib/db/sql";
import { getOccasion, occasionsReady } from "@/features/occasions/queries";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { buildInquirySubmitted } from "@/lib/email-templates";
import { buildSubmissionSchema, enabledFields, type FormSchema } from "./form-schema";
import { loadFormByToken } from "./public";

export type PublicFormResult = { ok: true; savedAt?: string } | { ok: false; error: "invalid" | "rate_limited" | "validation" | "server"; fieldErrors?: Record<string, string> };

function issuesToFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".");
    if (!out[key]) out[key] = issue.code === "invalid_type" && issue.input === undefined ? "required" : issue.message;
  }
  return out;
}

/** Every file id in the submission must be an upload belonging to this form and field. */
function filesBelongToForm(schema: FormSchema, data: Record<string, unknown>, uploads: { id: string; field_key: string | null }[]): boolean {
  const owned = new Map(uploads.map((u) => [u.id, u.field_key]));
  for (const field of enabledFields(schema)) {
    if (field.type !== "files") continue;
    const ids = (data[field.key] as string[] | undefined) ?? [];
    if (ids.some((id) => owned.get(id) !== field.key)) return false;
  }
  return true;
}

async function persist(token: string, raw: unknown, mode: "draft" | "submit"): Promise<PublicFormResult> {
  const ip = (await clientIp()) ?? "unknown";
  const limit = await rateLimit(`form-${mode}`, `${ip}:${token.slice(0, 12)}`, mode === "draft" ? 60 : 10, "10 m");
  if (!limit.success) {
    log.warn("inquiry_form.rate_limited", { meta: { mode } });
    return { ok: false, error: "rate_limited" };
  }

  const form = await loadFormByToken(token);
  if (form.state !== "open") return { ok: false, error: "invalid" };

  const parsed = buildSubmissionSchema(form.schema, mode).safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = issuesToFieldErrors(parsed.error);
    log.warn("inquiry_form.validation_failed", { entity: { type: "inquiry_forms", id: form.id }, meta: { mode, fields: Object.keys(fieldErrors) } });
    return { ok: false, error: "validation", fieldErrors };
  }
  if (!filesBelongToForm(form.schema, parsed.data, form.uploads)) return { ok: false, error: "validation", fieldErrors: { _form: "files" } };

  const now = new Date().toISOString();
  const isDraft = mode === "draft";
  try {
    if (mode === "submit") {
      const submittedIp = ip === "unknown" ? null : ip;
      await sql`
        insert into inquiry_submissions (inquiry_form_id, data, is_draft, submitted_ip)
        values (${form.id}, ${sql.json(parsed.data as never)}, ${isDraft}, ${submittedIp})
        on conflict (inquiry_form_id) do update set data = excluded.data, is_draft = excluded.is_draft, submitted_ip = excluded.submitted_ip`;
    } else {
      await sql`
        insert into inquiry_submissions (inquiry_form_id, data, is_draft)
        values (${form.id}, ${sql.json(parsed.data as never)}, ${isDraft})
        on conflict (inquiry_form_id) do update set data = excluded.data, is_draft = excluded.is_draft`;
    }
  } catch (e) {
    log.error("inquiry_form.save_failed", { entity: { type: "inquiry_forms", id: form.id }, error: e, message: `save failed: ${dbError(e)}`, meta: { mode } });
    return { ok: false, error: "server" };
  }

  // Only advance status if the form is still open (guards against a double submit race).
  const updated = await (mode === "submit"
    ? sql`update inquiry_forms set status = 'submitted', submitted_at = ${now}, last_saved_at = ${now}
          where id = ${form.id} and status::text in ('sent', 'opened', 'draft') returning id`
    : sql`update inquiry_forms set status = 'draft', last_saved_at = ${now}
          where id = ${form.id} and status::text in ('sent', 'opened', 'draft') returning id`
  ).catch(() => []);
  if (!updated.length) return { ok: false, error: "invalid" };

  if (mode === "submit") {
    if (form.weddingId) {
      await sql`update weddings set status = 'details_received'
        where id = ${form.weddingId} and status::text in ('new_inquiry', 'form_sent')`.catch(() => {});
    }
    await audit({ actorType: "customer_token", action: "inquiry_form.submit", entity: "inquiry_forms", entityId: form.id });
    const to = process.env.ADMIN_NOTIFY_EMAIL;
    if (to) {
      const d = parsed.data as Record<string, string | undefined>;
      const couple = [d.groom_name, d.bride_name].filter(Boolean).join(" & ") || form.customerName;
      const occasion = await formOccasionName(form.id).catch(() => undefined);
      const email = buildInquirySubmitted({ occasion, formId: form.id, customerName: form.customerName, couple, weddingDate: d.wedding_date, city: d.city });
      await sendEmail({ to, template: "inquiry_submitted", ...email, payload: { formId: form.id } });
    } else {
      log.warn("email.not_configured", { message: "ADMIN_NOTIFY_EMAIL not set; no submission email sent.", entity: { type: "inquiry_forms", id: form.id } });
    }
    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
  } else {
    log.info("inquiry_form.save", { entity: { type: "inquiry_forms", id: form.id } });
  }
  return { ok: true, savedAt: now };
}

/** Lowercase occasion name for the admin email. */
async function formOccasionName(formId: string): Promise<string | undefined> {
  if (!(await occasionsReady())) return undefined;
  const [row] = await sql<{ occasion: string }[]>`select occasion from inquiry_forms where id = ${formId}`;
  return (await getOccasion(row?.occasion)).name.en.toLowerCase();
}

export const saveDraft = withLogging("action.inquiries.saveDraft", async function saveDraft(token: string, data: unknown): Promise<PublicFormResult> {
  return persist(token, data, "draft");
});

export const submitForm = withLogging("action.inquiries.submitForm", async function submitForm(token: string, data: unknown): Promise<PublicFormResult> {
  return persist(token, data, "submit");
});
