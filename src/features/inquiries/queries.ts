import "server-only";
import { createClient } from "@/lib/db/server";
import { formSchemaZ, type FormSchema, type SubmissionData } from "./form-schema";

export type InquiryListRow = {
  id: string;
  status: string;
  label: string | null;
  language: string;
  created_at: string;
  opened_at: string | null;
  submitted_at: string | null;
  last_saved_at: string | null;
  expires_at: string;
  revoked_at: string | null;
  customer: { id: string; full_name: string } | null;
};

export const inquiryFilters = ["all", "submitted", "waiting", "converted"] as const;
export type InquiryFilter = (typeof inquiryFilters)[number];

export async function listInquiries(filter: InquiryFilter) {
  const supabase = await createClient();
  let q = supabase
    .from("inquiry_forms")
    .select("id, status, label, language, created_at, opened_at, submitted_at, last_saved_at, expires_at, revoked_at, customer:customers(id, full_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (filter === "submitted") q = q.eq("status", "submitted");
  if (filter === "waiting") q = q.in("status", ["sent", "opened", "draft"]).is("revoked_at", null);
  if (filter === "converted") q = q.eq("status", "locked");
  const { data, error } = await q;
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, rows: (data ?? []) as unknown as InquiryListRow[] };
}

export type InquiryDetail = InquiryListRow & {
  wedding_id: string | null;
  schema: FormSchema | null;
  data: SubmissionData;
  uploads: { id: string; field_key: string | null; path: string; width: number | null; height: number | null }[];
};

export async function getInquiry(id: string): Promise<InquiryDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_forms")
    .select(
      "id, status, label, language, created_at, opened_at, submitted_at, last_saved_at, expires_at, revoked_at, wedding_id, schema_snapshot, " +
        "customer:customers(id, full_name), inquiry_submissions(data), uploads(id, field_key, path, width, height)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as unknown as InquiryListRow & {
    wedding_id: string | null;
    schema_snapshot: unknown;
    inquiry_submissions: { data: SubmissionData } | { data: SubmissionData }[] | null;
    uploads: InquiryDetail["uploads"];
  };
  const sub = Array.isArray(row.inquiry_submissions) ? row.inquiry_submissions[0] : row.inquiry_submissions;
  const schema = formSchemaZ.safeParse(row.schema_snapshot);
  return { ...row, schema: schema.success ? schema.data : null, data: sub?.data ?? {}, uploads: row.uploads ?? [] };
}
