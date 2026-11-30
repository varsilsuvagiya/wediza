import "server-only";
import { createServiceClient } from "@/lib/db/service";
import { hashToken, isWellFormedToken } from "@/lib/tokens";
import { formSchemaZ, type FormLocale, type FormSchema, type SubmissionData } from "./form-schema";

export type PublicUpload = { id: string; field_key: string | null; path: string };

export type LoadedForm =
  | { state: "invalid" }
  | { state: "expired" }
  | { state: "submitted"; language: FormLocale; customerName: string }
  | {
      state: "open";
      id: string;
      customerId: string;
      weddingId: string | null;
      language: FormLocale;
      schema: FormSchema;
      data: SubmissionData;
      uploads: PublicUpload[];
      customerName: string;
    };

/**
 * Resolve a form from its raw token. Uses the service client (customers have no session),
 * so every query below is scoped to the single form the token's hash identifies.
 */
export async function loadFormByToken(token: string, { markOpened = false } = {}): Promise<LoadedForm> {
  if (!isWellFormedToken(token)) return { state: "invalid" };
  const db = createServiceClient();
  const { data: form } = await db
    .from("inquiry_forms")
    .select("id, customer_id, wedding_id, status, language, schema_snapshot, expires_at, revoked_at, opened_at, customers(full_name), inquiry_submissions(data)")
    .eq("token_hash", hashToken(token))
    .maybeSingle();

  if (!form || form.revoked_at) return { state: "invalid" };
  const language = (form.language ?? "en") as FormLocale;
  const customerName = (form.customers as unknown as { full_name: string } | null)?.full_name ?? "";
  if (form.status === "submitted" || form.status === "locked") return { state: "submitted", language, customerName };
  if (new Date(form.expires_at) < new Date()) return { state: "expired" };

  const schema = formSchemaZ.safeParse(form.schema_snapshot);
  if (!schema.success) return { state: "invalid" };

  if (markOpened && !form.opened_at) {
    await db.from("inquiry_forms").update({ opened_at: new Date().toISOString(), status: form.status === "sent" ? "opened" : form.status }).eq("id", form.id);
  }

  const { data: uploads } = await db.from("uploads").select("id, field_key, path").eq("inquiry_form_id", form.id).order("created_at");
  const submission = (form.inquiry_submissions as unknown as { data: SubmissionData } | { data: SubmissionData }[] | null);
  const data = Array.isArray(submission) ? (submission[0]?.data ?? {}) : (submission?.data ?? {});

  return {
    state: "open",
    id: form.id,
    customerId: form.customer_id,
    weddingId: form.wedding_id,
    language,
    schema: schema.data,
    data,
    uploads: uploads ?? [],
    customerName,
  };
}
