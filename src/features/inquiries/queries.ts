import "server-only";
import { sql, dbError } from "@/lib/db/sql";
import { DEFAULT_OCCASION } from "@/lib/occasions";
import { occasionsReady } from "@/features/occasions/queries";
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

const listColumns = () => sql`
  f.id, f.status::text as status, f.label, f.language, f.created_at, f.opened_at, f.submitted_at, f.last_saved_at, f.expires_at, f.revoked_at,
  (select json_build_object('id', c.id, 'full_name', c.full_name) from customers c where c.id = f.customer_id) as customer`;

export async function listInquiries(filter: InquiryFilter) {
  const where =
    filter === "submitted"
      ? sql`where f.status = 'submitted'`
      : filter === "waiting"
        ? sql`where f.status::text in ('sent', 'opened', 'draft') and f.revoked_at is null`
        : filter === "converted"
          ? sql`where f.status = 'locked'`
          : sql``;
  try {
    const rows = await sql<InquiryListRow[]>`
      select ${listColumns()} from inquiry_forms f ${where} order by f.created_at desc limit 200`;
    return { ok: true as const, rows: [...rows] };
  } catch (e) {
    return { ok: false as const, error: dbError(e) };
  }
}

export type InquiryDetail = InquiryListRow & {
  occasion: string;
  wedding_id: string | null;
  schema: FormSchema | null;
  data: SubmissionData;
  uploads: { id: string; field_key: string | null; path: string; width: number | null; height: number | null }[];
};

export async function getInquiry(id: string): Promise<InquiryDetail | null> {
  try {
    const occasion = (await occasionsReady()) ? sql`f.occasion` : sql`${DEFAULT_OCCASION}::text as occasion`;
    const [row] = await sql<(InquiryListRow & { occasion: string; wedding_id: string | null; schema_snapshot: unknown; sub_data: SubmissionData | null; uploads: InquiryDetail["uploads"] })[]>`
      select ${listColumns()}, ${occasion}, f.wedding_id, f.schema_snapshot,
        (select s.data from inquiry_submissions s where s.inquiry_form_id = f.id limit 1) as sub_data,
        coalesce((
          select json_agg(json_build_object('id', u.id, 'field_key', u.field_key, 'path', u.path, 'width', u.width, 'height', u.height))
          from uploads u where u.inquiry_form_id = f.id
        ), '[]'::json) as uploads
      from inquiry_forms f where f.id = ${id}`;
    if (!row) return null;
    const { sub_data, ...rest } = row;
    const schema = formSchemaZ.safeParse(row.schema_snapshot);
    return { ...rest, schema: schema.success ? schema.data : null, data: sub_data ?? {}, uploads: row.uploads ?? [] };
  } catch {
    return null;
  }
}
