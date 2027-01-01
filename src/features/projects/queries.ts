import "server-only";
import { sql, dbError } from "@/lib/db/sql";
import { DEFAULT_OCCASION, projectTitle } from "@/lib/occasions";
import { listOccasions, occasionsReady } from "@/features/occasions/queries";
import { attentionGroups, weddingStatuses, type WeddingStatus } from "@/lib/workflow";

export type ProjectRow = {
  id: string;
  code: string;
  /** Slug of the occasion; "wedding" before the occasions migration. */
  occasion: string;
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

/**
 * Columns of ProjectRow, for a query over `weddings w`. Takes `await occasionsReady()`.
 * Stays synchronous: returning a SQL fragment from an async function would run it as a query.
 */
const listCols = (ready: boolean) => sql`
  w.id, w.code, ${ready ? sql`w.occasion` : sql`${DEFAULT_OCCASION}::text as occasion`}, w.status, w.status_changed_at, w.bride_name, w.groom_name, w.wedding_date, w.city, w.delivery_deadline,
  (select json_build_object('id', c.id, 'full_name', c.full_name, 'phone', c.phone, 'whatsapp', c.whatsapp) from customers c where c.id = w.customer_id) as customer,
  (select json_build_object('id', k.id, 'name', k.name) from packages k where k.id = w.package_id) as package`;

export type ProjectFilter = { q?: string; status?: string; group?: string; occasion?: string; includeClosed?: boolean; sort?: ProjectSort; dir?: "asc" | "desc"; page?: number; pageSize?: number };

/** Sortable columns of the project list (whitelisted SQL, never user text). */
export const projectSorts = {
  wedding: "w.wedding_date",
  deadline: "w.delivery_deadline",
  updated: "w.status_changed_at",
  code: "w.code",
} as const;
export type ProjectSort = keyof typeof projectSorts;

function clean(q: string) {
  return q.replace(/[%_\\,()*]/g, " ").trim().slice(0, 100);
}

export async function listProjects(filter: ProjectFilter) {
  const group = attentionGroups.find((g) => g.key === filter.group);
  const statusFilter = group
    ? sql`and w.status::text = any(${group.statuses as unknown as string[]})`
    : filter.status && (weddingStatuses as readonly string[]).includes(filter.status)
      ? sql`and w.status::text = ${filter.status}`
      : !filter.includeClosed
        ? sql`and w.status not in ('completed', 'cancelled')`
        : sql``;
  const term = filter.q ? clean(filter.q) : "";
  const like = `%${term}%`;
  const search = term ? sql`and (w.bride_name ilike ${like} or w.groom_name ilike ${like} or w.code ilike ${like} or w.city ilike ${like})` : sql``;
  try {
    const ready = await occasionsReady();
    const occasionFilter = ready && filter.occasion ? sql`and w.occasion = ${filter.occasion}` : sql``;
    const sort = filter.sort && filter.sort in projectSorts ? filter.sort : "wedding";
    const dir = filter.dir === "desc" ? "desc" : "asc";
    const size = Math.min(300, filter.pageSize ?? 300);
    const page = Math.max(1, filter.page ?? 1);
    const rows = await sql<(ProjectRow & { total: number })[]>`
      select ${listCols(ready)}, count(*) over()::int as total from weddings w
       where w.deleted_at is null ${statusFilter} ${occasionFilter} ${search}
       order by ${sql.unsafe(projectSorts[sort])} ${sql.unsafe(dir)} nulls last, w.id
       limit ${size} offset ${(page - 1) * size}`;
    return { ok: true as const, rows: [...rows], total: rows[0]?.total ?? 0 };
  } catch (e) {
    return { ok: false as const, error: dbError(e) };
  }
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

/** Full project. Callers authorise first (requireAdmin() or a verified signed token). */
export async function getProject(id: string): Promise<ProjectDetail | null> {
  const ready = await occasionsReady();
  const [p] = await sql<ProjectDetail[]>`
    select ${listCols(ready)}, w.customer_id, w.package_id, w.primary_language, w.languages, w.internal_notes, w.content, w.slug,
           w.published_at, w.expires_at, w.created_at,
           coalesce((select json_agg(json_build_object('id', e.id, 'kind', e.kind, 'name', e.name, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
                       'venue_name', e.venue_name, 'address', e.address, 'maps_url', e.maps_url, 'dress_code', e.dress_code,
                       'description', e.description, 'sort_order', e.sort_order, 'details', e.details, 'image_upload_id', e.image_upload_id))
                       from wedding_events e where e.wedding_id = w.id), '[]') as events,
           coalesce((select json_agg(json_build_object('id', u.id, 'kind', u.kind, 'path', u.path, 'bucket', u.bucket))
                       from uploads u where u.wedding_id = w.id), '[]') as uploads,
           coalesce((select json_agg(json_build_object('id', h.id, 'from_status', h.from_status, 'to_status', h.to_status, 'note', h.note, 'created_at', h.created_at))
                       from wedding_status_history h where h.wedding_id = w.id), '[]') as history,
           coalesce((select json_agg(json_build_object('id', f.id, 'status', f.status, 'submitted_at', f.submitted_at))
                       from inquiry_forms f where f.wedding_id = w.id), '[]') as forms
      from weddings w
     where w.id = ${id} and w.deleted_at is null`;
  if (!p) return null;
  p.events.sort((a, b) => (a.starts_at ?? "9999").localeCompare(b.starts_at ?? "9999") || a.sort_order - b.sort_order);
  p.history.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return p;
}

export type ProjectSummary = ProjectRow & { package_id: string | null; primary_language: string };

/**
 * Header fields for the project tabs (billing, design, kankotri, previews), without the events,
 * uploads, history and forms aggregates that only the project page and the Website tab need.
 */
export async function getProjectSummary(id: string): Promise<ProjectSummary | null> {
  const ready = await occasionsReady();
  const [p] = await sql<ProjectSummary[]>`
    select ${listCols(ready)}, w.package_id, w.primary_language
      from weddings w
     where w.id = ${id} and w.deleted_at is null`;
  return p ?? null;
}

export async function getActivity(weddingId: string) {
  // activity_logs (current) plus audit_logs (written before activity_logs existed).
  return sql<{ id: string; action: string; created_at: string; actor_type: string }[]>`
    select * from (
      select id::text, event as action, created_at, actor_type from activity_logs
       where entity_type = 'weddings' and entity_id = ${weddingId} and level <> 'debug'
      union all
      select id::text, action, created_at, actor_type::text from audit_logs where entity_id = ${weddingId}
    ) a order by created_at desc limit 50`;
}

/** Choices for the project form. `customers: false` skips the customer list (edit form, customer locked). */
export async function projectFormOptions({ customers: withCustomers = true }: { customers?: boolean } = {}) {
  const ready = await occasionsReady();
  const [customers, packages, occasions] = await Promise.all([
    withCustomers
      ? sql<{ id: string; full_name: string }[]>`select id, full_name from customers where deleted_at is null order by full_name limit 1000`
      : Promise.resolve([] as { id: string; full_name: string }[]),
    sql<{ id: string; name: string; occasions: string[] | null }[]>`
      select id, name, ${ready ? sql`occasions` : sql`null::text[] as occasions`} from packages where deleted_at is null and active order by sort_order`,
    listOccasions(),
  ]);
  return { customers: [...customers], packages: [...packages], occasions };
}

export type CalendarItem = { id: string; date: string; kind: "wedding" | "event" | "deadline"; title: string; projectId: string; time?: string };

type CoupleRef = { id: string; code: string; bride_name: string | null; groom_name: string | null };

/** Weddings, functions and delivery deadlines within [from, to] (YYYY-MM-DD, inclusive). */
export async function calendarItems(from: string, to: string): Promise<{ ok: true; items: CalendarItem[] } | { ok: false; error: string }> {
  let w: (CoupleRef & { wedding_date: string })[];
  let d: (CoupleRef & { delivery_deadline: string })[];
  let e: { id: string; name: Record<string, string>; starts_at: string | null; wedding: CoupleRef & { deleted_at: string | null; status: string } }[];
  try {
    [w, d, e] = await Promise.all([
      sql<(CoupleRef & { wedding_date: string })[]>`
        select id, code, bride_name, groom_name, wedding_date from weddings
         where deleted_at is null and status <> 'cancelled' and wedding_date between ${from} and ${to}`,
      sql<(CoupleRef & { delivery_deadline: string })[]>`
        select id, code, bride_name, groom_name, delivery_deadline from weddings
         where deleted_at is null and status not in ('completed', 'cancelled') and delivery_deadline between ${from} and ${to}`,
      sql<{ id: string; name: Record<string, string>; starts_at: string | null; wedding: CoupleRef & { deleted_at: string | null; status: string } }[]>`
        select e.id, e.name, e.starts_at,
               json_build_object('id', w.id, 'code', w.code, 'bride_name', w.bride_name, 'groom_name', w.groom_name, 'deleted_at', w.deleted_at, 'status', w.status) as wedding
          from wedding_events e join weddings w on w.id = e.wedding_id
         where e.starts_at >= ${`${from}T00:00:00+05:30`} and e.starts_at <= ${`${to}T23:59:59+05:30`}`,
    ]);
  } catch (err) {
    return { ok: false, error: dbError(err) };
  }

  const couple = (r: CoupleRef) => projectTitle(r, r.code);
  const items: CalendarItem[] = [];
  for (const r of w) items.push({ id: `w-${r.id}`, date: r.wedding_date, kind: "wedding", title: couple(r), projectId: r.id });
  for (const r of d) items.push({ id: `d-${r.id}`, date: r.delivery_deadline, kind: "deadline", title: `Deliver: ${couple(r)}`, projectId: r.id });
  for (const r of e) {
    const wed = r.wedding;
    if (wed.deleted_at || wed.status === "cancelled" || !r.starts_at) continue;
    const ist = new Date(new Date(r.starts_at).getTime() + 330 * 60_000).toISOString();
    items.push({ id: `e-${r.id}`, date: ist.slice(0, 10), time: ist.slice(11, 16), kind: "event", title: `${r.name.en ?? "Function"} · ${couple(wed)}`, projectId: wed.id });
  }
  return { ok: true, items };
}
