import "server-only";
import { sql, dbError } from "@/lib/db/sql";
import type { WeddingStatus } from "@/lib/workflow";

export type CustomerRow = {
  id: string;
  full_name: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  city: string | null;
  source: string | null;
  notes: string | null;
  created_at: string;
};

const PAGE_SIZE = 25;

/** Strip LIKE wildcards and punctuation from a search term (the term itself is always a bound parameter). */
function searchTerm(q: string): string {
  return q.replace(/[%_\\,()*]/g, " ").trim().slice(0, 100);
}

export async function listCustomers({ q, page }: { q?: string; page: number }) {
  const term = q ? searchTerm(q) : "";
  let search = sql``;
  if (term) {
    const like = `%${term}%`;
    const digits = term.replace(/\D/g, "");
    const dlike = `%${digits}%`;
    search =
      digits.length >= 4
        ? sql`and (full_name ilike ${like} or email ilike ${like} or city ilike ${like} or phone ilike ${dlike} or whatsapp ilike ${dlike})`
        : sql`and (full_name ilike ${like} or email ilike ${like} or city ilike ${like})`;
  }

  try {
    const data = await sql<(CustomerRow & { projects: number; total: number })[]>`
      select c.id, c.full_name, c.phone, c.whatsapp, c.email, c.city, c.source, c.notes, c.created_at,
        (select count(*)::int from weddings w where w.customer_id = c.id) as projects,
        count(*) over ()::int as total
      from customers c
      where c.deleted_at is null ${search}
      order by c.created_at desc
      limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`;
    let total = data[0]?.total ?? 0;
    if (!data.length && page > 1) {
      const [r] = await sql<{ n: number }[]>`select count(*)::int as n from customers where deleted_at is null ${search}`;
      total = r.n;
    }
    return {
      ok: true as const,
      rows: data.map(({ total: _t, ...r }) => r),
      total,
      pageSize: PAGE_SIZE,
    };
  } catch (e) {
    return { ok: false as const, error: dbError(e) };
  }
}

export type CustomerDetail = CustomerRow & {
  weddings: { id: string; code: string; status: WeddingStatus; bride_name: string | null; groom_name: string | null; wedding_date: string | null }[];
  forms: { id: string; status: string; label: string | null; created_at: string; submitted_at: string | null; expires_at: string; revoked_at: string | null }[];
};

export async function getCustomer(id: string): Promise<CustomerDetail | null> {
  try {
    const [row] = await sql<CustomerDetail[]>`
      select c.id, c.full_name, c.phone, c.whatsapp, c.email, c.city, c.source, c.notes, c.created_at,
        coalesce((
          select json_agg(json_build_object('id', w.id, 'code', w.code, 'status', w.status, 'bride_name', w.bride_name,
            'groom_name', w.groom_name, 'wedding_date', w.wedding_date))
          from weddings w where w.customer_id = c.id and w.deleted_at is null
        ), '[]'::json) as weddings,
        coalesce((
          select json_agg(json_build_object('id', f.id, 'status', f.status, 'label', f.label, 'created_at', f.created_at,
            'submitted_at', f.submitted_at, 'expires_at', f.expires_at, 'revoked_at', f.revoked_at) order by f.created_at desc)
          from inquiry_forms f where f.customer_id = c.id
        ), '[]'::json) as forms
      from customers c
      where c.id = ${id} and c.deleted_at is null`;
    return row ?? null;
  } catch {
    return null;
  }
}
