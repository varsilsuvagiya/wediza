"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServiceClient } from "@/lib/db/service";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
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
  if (!limit.success) return { ok: false, error: "rate_limited" };

  const form = await loadFormByToken(token);
  if (form.state !== "open") return { ok: false, error: "invalid" };

  const parsed = buildSubmissionSchema(form.schema, mode).safeParse(raw);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: issuesToFieldErrors(parsed.error) };
  if (!filesBelongToForm(form.schema, parsed.data, form.uploads)) return { ok: false, error: "validation", fieldErrors: { _form: "files" } };

  const db = createServiceClient();
  const now = new Date().toISOString();
  const { error } = await db
    .from("inquiry_submissions")
    .upsert(
      { inquiry_form_id: form.id, data: parsed.data, is_draft: mode === "draft", ...(mode === "submit" ? { submitted_ip: ip === "unknown" ? null : ip } : {}) },
      { onConflict: "inquiry_form_id" },
    );
  if (error) {
    console.error("[inquiry] save failed:", error.message);
    return { ok: false, error: "server" };
  }

  // Only advance status if the form is still open (guards against a double submit race).
  const { data: updated } = await db
    .from("inquiry_forms")
    .update(mode === "submit" ? { status: "submitted", submitted_at: now, last_saved_at: now } : { status: "draft", last_saved_at: now })
    .eq("id", form.id)
    .in("status", ["sent", "opened", "draft"])
    .select("id");
  if (!updated?.length) return { ok: false, error: "invalid" };

  if (mode === "submit") {
    if (form.weddingId) {
      await db.from("weddings").update({ status: "details_received" }).eq("id", form.weddingId).in("status", ["new_inquiry", "form_sent"]);
    }
    await audit({ actorType: "customer_token", action: "inquiry_form.submit", entity: "inquiry_forms", entityId: form.id });
    const to = process.env.ADMIN_NOTIFY_EMAIL;
    if (to) {
      const d = parsed.data as Record<string, string | undefined>;
      const couple = [d.groom_name, d.bride_name].filter(Boolean).join(" & ") || form.customerName;
      await sendEmail({
        to,
        template: "inquiry_submitted",
        subject: `New wedding details: ${couple}`,
        text: [
          `${form.customerName} submitted their wedding details.`,
          d.wedding_date ? `Wedding date: ${d.wedding_date}` : null,
          d.city ? `City: ${d.city}` : null,
          "",
          `Review: ${site.url}/admin/inquiries/${form.id}`,
        ].filter((l) => l !== null).join("\n"),
        payload: { formId: form.id },
      });
    } else {
      console.warn("[inquiry] ADMIN_NOTIFY_EMAIL not set; no submission email sent.");
    }
    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
  }
  return { ok: true, savedAt: now };
}

export async function saveDraft(token: string, data: unknown): Promise<PublicFormResult> {
  return persist(token, data, "draft");
}

export async function submitForm(token: string, data: unknown): Promise<PublicFormResult> {
  return persist(token, data, "submit");
}
