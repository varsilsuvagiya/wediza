import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/db/server";
import { attentionGroups, weddingStatuses, type WeddingStatus } from "@/lib/workflow";

export type ProjectRow = {
  id: string;
  code: string;
  status: WeddingStatus;
  status_changed_at: string;
  bride_name: string | null;
  groom_name: string | null;
  wedding_date: string | null;
  city: string | null;
  delivery_deadline: string | null;
  customer: { id: string; full_name: string; phone: string | null; whatsapp: string | null } | null;
  package: { id: string; name: string } | null;
};

const LIST_COLS =
  "id, code, status, status_changed_at, bride_name, groom_name, wedding_date, city, delivery_deadline, " +
  "customer:customers(id, full_name, phone, whatsapp), package:packages(id, name)";

export type ProjectFilter = { q?: string; status?: string; group?: string; includeClosed?: boolean };

function clean(q: string) {
  return q.replace(/[%_\\,()*]/g, " ").trim().slice(0, 100);
}

export async function listProjects(filter: ProjectFilter) {
  const supabase = await createClient();
  let query = supabase.from("weddings").select(LIST_COLS).is("deleted_at", null).order("wedding_date", { ascending: true, nullsFirst: false }).limit(300);

  const group = attentionGroups.find((g) => g.key === filter.group);
  if (group) query = query.in("status", group.statuses);
  else if (filter.status && (weddingStatuses as readonly string[]).includes(filter.status)) query = query.eq("status", filter.status);
  else if (!filter.includeClosed) query = query.not("status", "in", "(completed,cancelled)");

  const term = filter.q ? clean(filter.q) : "";
  if (term) query = query.or(`bride_name.ilike.%${term}%,groom_name.ilike.%${term}%,code.ilike.%${term}%,city.ilike.%${term}%`);

  const { data, error } = await query;
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, rows: (data ?? []) as unknown as ProjectRow[] };
}

export type ProjectEvent = {
  id: string;
  kind: string;
  name: Record<string, string>;
  starts_at: string | null;
  ends_at: string | null;
  venue_name: string | null;
  address: string | null;
  maps_url: string | null;
  dress_code: string | null;
  description: Record<string, string>;
  sort_order: number;
  details?: { tagline?: Record<string, string>; program?: { time: string; title: Record<string, string> }[]; colors?: { name: string; hex: string }[] } | null;
  image_upload_id?: string | null;
};

export type ProjectDetail = ProjectRow & {
  primary_language: string;
  languages: string[];
  internal_notes: string | null;
  content: Record<string, unknown>;
  slug: string | null;
  published_at: string | null;
  expires_at: string | null;
  created_at: string;
  customer_id: string;
  package_id: string | null;
  events: ProjectEvent[];
  uploads: { id: string; kind: string; path: string; bucket: string }[];
  history: { id: string; from_status: WeddingStatus | null; to_status: WeddingStatus; note: string | null; created_at: string }[];
  forms: { id: string; status: string; submitted_at: string | null }[];
};

/** `db` defaults to the admin session client; pass the service client only after verifying a signed token. */
export async function getProject(id: string, db?: SupabaseClient): Promise<ProjectDetail | null> {
  const supabase = db ?? (await createClient());
  const { data, error } = await supabase
    .from("weddings")
    .select(
      `${LIST_COLS}, customer_id, package_id, primary_language, languages, internal_notes, content, slug, published_at, expires_at, created_at, ` +
        "events:wedding_events(id, kind, name, starts_at, ends_at, venue_name, address, maps_url, dress_code, description, sort_order, details, image_upload_id), " +
        "uploads:uploads!uploads_wedding_id_fkey(id, kind, path, bucket), " +
        "history:wedding_status_history(id, from_status, to_status, note, created_at), " +
        "forms:inquiry_forms(id, status, submitted_at)",
    )
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error || !data) return null;
  const p = data as unknown as ProjectDetail;
  p.events.sort((a, b) => (a.starts_at ?? "9999").localeCompare(b.starts_at ?? "9999") || a.sort_order - b.sort_order);
  p.history.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return p;
}

export async function getActivity(weddingId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("audit_logs")
    .select("id, action, created_at, actor_type")
    .eq("entity_id", weddingId)
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export async function projectFormOptions() {
  const supabase = await createClient();
  const [customers, packages] = await Promise.all([
    supabase.from("customers").select("id, full_name").is("deleted_at", null).order("full_name").limit(1000),
    supabase.from("packages").select("id, name").is("deleted_at", null).eq("active", true).order("sort_order"),
  ]);
  return { customers: customers.data ?? [], packages: packages.data ?? [] };
}

export type CalendarItem = { id: string; date: string; kind: "wedding" | "event" | "deadline"; title: string; projectId: string; time?: string };

/** Weddings, functions and delivery deadlines within [from, to] (YYYY-MM-DD, inclusive). */
export async function calendarItems(from: string, to: string): Promise<{ ok: true; items: CalendarItem[] } | { ok: false; error: string }> {
  const supabase = await createClient();
  const [w, d, e] = await Promise.all([
    supabase.from("weddings").select("id, code, bride_name, groom_name, wedding_date").is("deleted_at", null).neq("status", "cancelled").gte("wedding_date", from).lte("wedding_date", to),
    supabase.from("weddings").select("id, code, bride_name, groom_name, delivery_deadline").is("deleted_at", null).not("status", "in", "(completed,cancelled)").gte("delivery_deadline", from).lte("delivery_deadline", to),
    supabase
      .from("wedding_events")
      .select("id, name, starts_at, wedding:weddings!inner(id, code, bride_name, groom_name, deleted_at, status)")
      .gte("starts_at", `${from}T00:00:00+05:30`)
      .lte("starts_at", `${to}T23:59:59+05:30`),
  ]);
  const error = w.error ?? d.error ?? e.error;
  if (error) return { ok: false, error: error.message };

  const couple = (r: { code: string; bride_name: string | null; groom_name: string | null }) =>
    r.groom_name && r.bride_name ? `${r.groom_name} & ${r.bride_name}` : r.code;
  const items: CalendarItem[] = [];
  for (const r of w.data ?? []) items.push({ id: `w-${r.id}`, date: r.wedding_date!, kind: "wedding", title: couple(r), projectId: r.id });
  for (const r of d.data ?? []) items.push({ id: `d-${r.id}`, date: r.delivery_deadline!, kind: "deadline", title: `Deliver: ${couple(r)}`, projectId: r.id });
  for (const r of e.data ?? []) {
    const wed = r.wedding as unknown as { id: string; code: string; bride_name: string | null; groom_name: string | null; deleted_at: string | null; status: string };
    if (wed.deleted_at || wed.status === "cancelled" || !r.starts_at) continue;
    const ist = new Date(new Date(r.starts_at).getTime() + 330 * 60_000).toISOString();
    items.push({ id: `e-${r.id}`, date: ist.slice(0, 10), time: ist.slice(11, 16), kind: "event", title: `${(r.name as Record<string, string>).en ?? "Function"} · ${couple(wed)}`, projectId: wed.id });
  }
  return { ok: true, items };
}
