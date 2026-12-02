import "server-only";
import { sql } from "@/lib/db/sql";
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
 * Resolve a form from its raw token. Customers have no session and the connection bypasses RLS,
 * so every query below is scoped to the single form the token's hash identifies.
 */
export async function loadFormByToken(token: string, { markOpened = false } = {}): Promise<LoadedForm> {
  if (!isWellFormedToken(token)) return { state: "invalid" };
  const [form] = await sql<{
    id: string;
    customer_id: string;
    wedding_id: string | null;
    status: string;
    language: string | null;
    schema_snapshot: unknown;
    expires_at: string;
    revoked_at: string | null;
    opened_at: string | null;
    customer_name: string | null;
    sub_data: SubmissionData | null;
  }[]>`
    select f.id, f.customer_id, f.wedding_id, f.status::text as status, f.language, f.schema_snapshot, f.expires_at, f.revoked_at, f.opened_at,
      (select c.full_name from customers c where c.id = f.customer_id) as customer_name,
      (select s.data from inquiry_submissions s where s.inquiry_form_id = f.id limit 1) as sub_data
    from inquiry_forms f
    where f.token_hash = ${hashToken(token)}
    limit 2`.catch(() => []);

  if (!form || form.revoked_at) return { state: "invalid" };
  const language = (form.language ?? "en") as FormLocale;
  const customerName = form.customer_name ?? "";
  if (form.status === "submitted" || form.status === "locked") return { state: "submitted", language, customerName };
  if (new Date(form.expires_at) < new Date()) return { state: "expired" };

  const schema = formSchemaZ.safeParse(form.schema_snapshot);
  if (!schema.success) return { state: "invalid" };

  if (markOpened && !form.opened_at) {
    await sql`update inquiry_forms set opened_at = now(), status = ${form.status === "sent" ? "opened" : form.status} where id = ${form.id}`.catch(() => {});
  }

  const uploads = await sql<PublicUpload[]>`
    select id, field_key, path from uploads where inquiry_form_id = ${form.id} order by created_at`.catch(() => null);
  const data = form.sub_data ?? {};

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
