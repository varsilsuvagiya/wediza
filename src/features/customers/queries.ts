import "server-only";
import { createClient } from "@/lib/db/server";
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

/** Escape characters with special meaning in PostgREST `or` filters and LIKE patterns. */
function searchTerm(q: string): string {
  return q.replace(/[%_\\,()*]/g, " ").trim().slice(0, 100);
}

export async function listCustomers({ q, page }: { q?: string; page: number }) {
  const supabase = await createClient();
  let query = supabase
    .from("customers")
    .select("id, full_name, phone, whatsapp, email, city, source, notes, created_at, weddings(count)", { count: "exact" })
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const term = q ? searchTerm(q) : "";
  if (term) {
    const digits = term.replace(/\D/g, "");
    const parts = [`full_name.ilike.%${term}%`, `email.ilike.%${term}%`, `city.ilike.%${term}%`];
    if (digits.length >= 4) parts.push(`phone.ilike.%${digits}%`, `whatsapp.ilike.%${digits}%`);
    query = query.or(parts.join(","));
  }

  const { data, error, count } = await query;
  if (error) return { ok: false as const, error: error.message };
  return {
    ok: true as const,
    rows: (data ?? []).map((r) => ({ ...(r as unknown as CustomerRow), projects: (r.weddings as unknown as { count: number }[])?.[0]?.count ?? 0 })),
    total: count ?? 0,
    pageSize: PAGE_SIZE,
  };
}

export type CustomerDetail = CustomerRow & {
  weddings: { id: string; code: string; status: WeddingStatus; bride_name: string | null; groom_name: string | null; wedding_date: string | null }[];
  forms: { id: string; status: string; label: string | null; created_at: string; submitted_at: string | null; expires_at: string; revoked_at: string | null }[];
};

export async function getCustomer(id: string): Promise<CustomerDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select(
      "id, full_name, phone, whatsapp, email, city, source, notes, created_at, " +
        "weddings(id, code, status, bride_name, groom_name, wedding_date, deleted_at), " +
        "inquiry_forms(id, status, label, created_at, submitted_at, expires_at, revoked_at)",
    )
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error || !data) return null;
  const { weddings, inquiry_forms, ...customer } = data as unknown as CustomerRow & {
    weddings: (CustomerDetail["weddings"][number] & { deleted_at: string | null })[];
    inquiry_forms: CustomerDetail["forms"];
  };
  return {
    ...customer,
    weddings: weddings.filter((w) => !w.deleted_at).map((w) => ({ id: w.id, code: w.code, status: w.status, bride_name: w.bride_name, groom_name: w.groom_name, wedding_date: w.wedding_date })),
    forms: [...inquiry_forms].sort((a, b) => b.created_at.localeCompare(a.created_at)),
  };
}
