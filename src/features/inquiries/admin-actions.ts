"use server";

import { withLogging } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { generateToken } from "@/lib/tokens";
import { audit } from "@/lib/audit";
import { site } from "@/lib/site";
import { DEFAULT_OCCASION } from "@/lib/occasions";
import { activeOccasions, occasionsReady } from "@/features/occasions/queries";
import { buildSubmissionSchema, configureForm, enabledFields, eventNamesOf, formForOccasion, formLocales, formSchemaZ, type FormSchema } from "./form-schema";
import { mapSubmissionToWedding } from "./convert";

export type SendFormState = { error?: string; link?: string; formId?: string };

const sendSchema = z.object({
  customerId: z.string().uuid(),
  language: z.enum(formLocales),
  expiresDays: z.coerce.number().int().min(1).max(60),
  label: z.string().trim().max(120).optional(),
  occasion: z.string().max(40),
});

/** Build per-field toggles from checkbox inputs named `enabled:<key>` / `required:<key>`, for every field, also those off by default. */
function togglesFrom(base: FormSchema, formData: FormData) {
  const toggles: Record<string, { enabled: boolean; required: boolean }> = {};
  for (const field of base.sections.flatMap((s) => s.fields)) {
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
export const sendInquiryForm = withLogging("action.inquiries.sendInquiryForm", async function sendInquiryForm(_prev: SendFormState, formData: FormData): Promise<SendFormState> {
  const admin = await requireAdmin();
  const parsed = sendSchema.safeParse({
    customerId: formData.get("customerId"),
    language: formData.get("language"),
    expiresDays: formData.get("expiresDays"),
    label: formData.get("label") || undefined,
    occasion: formData.get("occasion") || DEFAULT_OCCASION,
  });
  if (!parsed.success) return { error: "Invalid form settings." };

  const occasion = (await activeOccasions()).find((o) => o.slug === parsed.data.occasion);
  if (!occasion) return { error: "Choose an active occasion." };
  const base = formForOccasion(occasion);
  const schema = configureForm(base, togglesFrom(base, formData));
  if (enabledFields(schema).length === 0) return { error: "Enable at least one field." };

  // Before the occasions migration the column doesn't exist and every form is a wedding form.
  const ready = await occasionsReady();
  const { token, hash } = generateToken();
  let data: { id: string };
  try {
    [data] = await sql<{ id: string }[]>`
      insert into inquiry_forms (customer_id, schema_snapshot, token_hash, language, label, expires_at${ready ? sql`, occasion` : sql``})
      values (${parsed.data.customerId}, ${sql.json(schema as never)}, ${hash}, ${parsed.data.language}, ${parsed.data.label ?? null},
        ${new Date(Date.now() + parsed.data.expiresDays * 86_400_000).toISOString()}${ready ? sql`, ${occasion.slug}` : sql``})
      returning id`;
  } catch (e) {
    return { error: `Could not create form: ${dbError(e)}` };
  }

  // Move a fresh project of the same occasion forward: new_inquiry → form_sent.
  await sql`update weddings set status = 'form_sent' where customer_id = ${parsed.data.customerId} and status = 'new_inquiry'
    ${ready ? sql`and occasion = ${occasion.slug}` : sql``}`.catch(() => {});

  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.send", entity: "inquiry_forms", entityId: data.id });
  revalidatePath(`/admin/customers/${parsed.data.customerId}`);
  revalidatePath("/admin/inquiries");
  return { link: `${site.url}/f/${token}`, formId: data.id };
});

/** Replace a form's token (old link stops working) and return the new link once. */
export const regenerateFormLink = withLogging("action.inquiries.regenerateFormLink", async function regenerateFormLink(formId: string): Promise<SendFormState> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const { token, hash } = generateToken();
  const [data] = await sql<{ id: string; customer_id: string }[]>`
    update inquiry_forms set token_hash = ${hash}, revoked_at = null, expires_at = ${new Date(Date.now() + 14 * 86_400_000).toISOString()}
    where id = ${formId} and status <> 'locked'
    returning id, customer_id`.catch(() => []);
  if (!data) return { error: "Could not regenerate link." };
  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.regenerate", entity: "inquiry_forms", entityId: formId });
  revalidatePath(`/admin/customers/${data.customer_id}`);
  revalidatePath(`/admin/inquiries/${formId}`);
  return { link: `${site.url}/f/${token}`, formId };
});

export const revokeForm = withLogging("action.inquiries.revokeForm", async function revokeForm(formId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const [data] = await sql<{ customer_id: string }[]>`
    update inquiry_forms set revoked_at = now() where id = ${formId} returning customer_id`.catch(() => []);
  if (!data) return { error: "Could not revoke." };
  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.revoke", entity: "inquiry_forms", entityId: formId });
  revalidatePath(`/admin/customers/${data.customer_id}`);
  revalidatePath(`/admin/inquiries/${formId}`);
  return {};
});

/** Reopen a submitted form so the customer can edit and resubmit. */
export const reopenForm = withLogging("action.inquiries.reopenForm", async function reopenForm(formId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  try {
    await sql`update inquiry_forms set status = 'draft', submitted_at = null where id = ${formId} and status = 'submitted'`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await sql`update inquiry_submissions set is_draft = true where inquiry_form_id = ${formId}`.catch(() => {});
  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.reopen", entity: "inquiry_forms", entityId: formId });
  revalidatePath(`/admin/inquiries/${formId}`);
  return {};
});

/** Turn a submitted form into a wedding project (atomic database function). */
export const convertToProject = withLogging("action.inquiries.convertToProject", async function convertToProject(formId: string): Promise<{ error?: string; weddingId?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(formId).success) return { error: "Invalid form." };
  const [form] = await sql<{ id: string; customer_id: string; status: string; schema_snapshot: unknown; sub_data: unknown }[]>`
    select f.id, f.customer_id, f.status::text as status, f.schema_snapshot,
      (select s.data from inquiry_submissions s where s.inquiry_form_id = f.id limit 1) as sub_data
    from inquiry_forms f where f.id = ${formId}`.catch(() => []);
  if (!form) return { error: "Form not found." };
  if (form.status !== "submitted") return { error: "Only submitted forms can be converted." };

  const schema = formSchemaZ.safeParse(form.schema_snapshot);
  const raw = form.sub_data;
  if (!schema.success) return { error: "Form definition is invalid." };
  // Re-validate stored data against its own snapshot before it becomes project data.
  const parsed = buildSubmissionSchema(schema.data, "draft").safeParse(raw ?? {});
  if (!parsed.success) return { error: "Stored submission failed validation." };

  const { wedding, events } = mapSubmissionToWedding(parsed.data, eventNamesOf(schema.data));
  let weddingId: string;
  try {
    [{ id: weddingId }] = await sql<{ id: string }[]>`
      select convert_inquiry_to_wedding(${formId}, ${sql.json(wedding as never)}, ${sql.json(events as never)}) as id`;
  } catch (e) {
    return { error: `Could not convert: ${dbError(e)}` };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "inquiry_form.convert", entity: "inquiry_forms", entityId: formId, diff: { weddingId } });
  revalidatePath(`/admin/inquiries/${formId}`);
  revalidatePath(`/admin/customers/${form.customer_id}`);
  revalidatePath("/admin");
  return { weddingId };
});
