"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { generateToken } from "@/lib/tokens";
import { audit } from "@/lib/audit";
import { site } from "@/lib/site";
import { buildSubmissionSchema, configureForm, defaultFormSchema, enabledFields, formLocales, formSchemaZ } from "./form-schema";
import { mapSubmissionToWedding } from "./convert";

export type SendFormState = { error?: string; link?: string; formId?: string };

const sendSchema = z.object({
  customerId: z.string().uuid(),
  language: z.enum(formLocales),
  expiresDays: z.coerce.number().int().min(1).max(60),
  label: z.string().trim().max(120).optional(),
});

/** Build per-field toggles from checkbox inputs named `enabled:<key>` / `required:<key>`. */
function togglesFrom(formData: FormData) {
  const toggles: Record<string, { enabled: boolean; required: boolean }> = {};
  for (const field of enabledFields(defaultFormSchema)) {
    toggles[field.key] = {
      enabled: formData.get(`enabled:${field.key}`) === "on",
      required: formData.get(`required:${field.key}`) === "on",
    };
  }
  return toggles;
}

/**
 * Create a tokenised inquiry form for a customer. The raw token is returned exactly once
 * (only its SHA-256 hash is stored). If the link is lost, generate a new one.
 */
export async function sendInquiryForm(_prev: SendFormState, formData: FormData): Promise<SendFormState> {
  const admin = await requireAdmin();
  const parsed = sendSchema.safeParse({
    customerId: formData.get("customerId"),
    language: formData.get("language"),
    expiresDays: formData.get("expiresDays"),
    label: formData.get("label") || undefined,
  });
  if (!parsed.success) return { error: "Invalid form settings." };

  const schema = configureForm(defaultFormSchema, togglesFrom(formData));
  if (enabledFields(schema).length === 0) return { error: "Enable at least one field." };

  const { token, hash } = generateToken();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_forms")
    .insert({
      customer_id: parsed.data.customerId,
      schema_snapshot: schema,
      token_hash: hash,
      language: parsed.data.language,
      label: parsed.data.label ?? null,
      expires_at: new Date(Date.now() + parsed.data.expiresDays * 86_400_000).toISOString(),
    })
    .select("id")
    .single();
  if (error) return { error: `Could not create form: ${error.message}` };

  // Move a fresh project forward: new_inquiry → form_sent.
  await supabase.from("weddings").update({ status: "form_sent" }).eq("customer_id", parsed.data.customerId).eq("status", "new_inquiry");

  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.send", entity: "inquiry_forms", entityId: data.id });
  revalidatePath(`/admin/customers/${parsed.data.customerId}`);
  revalidatePath("/admin/inquiries");
  return { link: `${site.url}/f/${token}`, formId: data.id };
}

/** Replace a form's token (old link stops working) and return the new link once. */
export async function regenerateFormLink(formId: string): Promise<SendFormState> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const { token, hash } = generateToken();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_forms")
    .update({ token_hash: hash, revoked_at: null, expires_at: new Date(Date.now() + 14 * 86_400_000).toISOString() })
    .eq("id", formId)
    .neq("status", "locked")
    .select("id, customer_id")
    .single();
  if (error || !data) return { error: "Could not regenerate link." };
  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.regenerate", entity: "inquiry_forms", entityId: formId });
  revalidatePath(`/admin/customers/${data.customer_id}`);
  revalidatePath(`/admin/inquiries/${formId}`);
  return { link: `${site.url}/f/${token}`, formId };
}

export async function revokeForm(formId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_forms")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", formId)
    .select("customer_id")
    .single();
  if (error || !data) return { error: "Could not revoke." };
  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.revoke", entity: "inquiry_forms", entityId: formId });
  revalidatePath(`/admin/customers/${data.customer_id}`);
  revalidatePath(`/admin/inquiries/${formId}`);
  return {};
}

/** Reopen a submitted form so the customer can edit and resubmit. */
export async function reopenForm(formId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const supabase = await createClient();
  const { error } = await supabase.from("inquiry_forms").update({ status: "draft", submitted_at: null }).eq("id", formId).eq("status", "submitted");
  if (error) return { error: error.message };
  await supabase.from("inquiry_submissions").update({ is_draft: true }).eq("inquiry_form_id", formId);
  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.reopen", entity: "inquiry_forms", entityId: formId });
  revalidatePath(`/admin/inquiries/${formId}`);
  return {};
}

/** Turn a submitted form into a wedding project (atomic database function). */
export async function convertToProject(formId: string): Promise<{ error?: string; weddingId?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const supabase = await createClient();

  const { data: form } = await supabase
    .from("inquiry_forms")
    .select("id, customer_id, status, schema_snapshot, inquiry_submissions(data)")
    .eq("id", formId)
    .maybeSingle();
  if (!form) return { error: "Form not found." };
  if (form.status !== "submitted") return { error: "Only submitted forms can be converted." };

  const schema = formSchemaZ.safeParse(form.schema_snapshot);
  const sub = form.inquiry_submissions as unknown as { data: unknown } | { data: unknown }[] | null;
  const raw = Array.isArray(sub) ? sub[0]?.data : sub?.data;
  if (!schema.success) return { error: "Form definition is invalid." };
  // Re-validate stored data against its own snapshot before it becomes project data.
  const parsed = buildSubmissionSchema(schema.data, "draft").safeParse(raw ?? {});
  if (!parsed.success) return { error: "Stored submission failed validation." };

  const { wedding, events } = mapSubmissionToWedding(parsed.data);
  const { data: weddingId, error } = await supabase.rpc("convert_inquiry_to_wedding", { p_form_id: formId, p_wedding: wedding, p_events: events });
  if (error) return { error: `Could not convert: ${error.message}` };

  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.convert", entity: "inquiry_forms", entityId: formId, diff: { weddingId } });
  revalidatePath(`/admin/inquiries/${formId}`);
  revalidatePath(`/admin/customers/${form.customer_id}`);
  revalidatePath("/admin");
  return { weddingId: weddingId as string };
}
