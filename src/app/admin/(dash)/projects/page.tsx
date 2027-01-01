import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, FileText, LayoutGrid, List, Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listProjects, projectSorts, type ProjectRow, type ProjectSort } from "@/features/projects/queries";
import { DEFAULT_OCCASION, projectTitle } from "@/lib/occasions";
import { listOccasions } from "@/features/occasions/queries";
import { attentionGroups, statusMeta, weddingStatuses } from "@/lib/workflow";
import { daysUntil, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Button, Card, EmptyState, ErrorBox, inputClass, LinkButton, LinkTabs, PageTitle, Pagination, selectClass, SortTh, Table, TBody, Td, Th, THead, Tr } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Projects" };

const PAGE = 50;

export default async function ProjectsPage({ searchParams }: PageProps<"/admin/projects">) {
  await requireAdmin();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const view = str("view") === "list" ? "list" : "board";
  const sort: ProjectSort = str("sort") in projectSorts ? (str("sort") as ProjectSort) : "wedding";
  const dir = str("dir") === "desc" ? "desc" : "asc";
  const page = Math.max(1, Number(str("page")) || 1);
  const filter = { q: str("q"), status: str("status"), group: str("group"), occasion: str("occasion"), includeClosed: str("closed") === "1" };
  // Board: open projects in one go (bounded at 300). List: 50 per page, sortable.
  const [result, occasions] = await Promise.all([listProjects(view === "list" ? { ...filter, sort, dir, page, pageSize: PAGE } : filter), listOccasions()]);
  const offered = occasions.filter((o) => o.status !== "draft" || o.slug === filter.occasion);
  const filtered = !!(filter.q || filter.status || filter.group || filter.occasion);
  // Names shown on the projects; the wedding needs none.
  const names: OccasionNames = Object.fromEntries(occasions.filter((o) => o.slug !== DEFAULT_OCCASION).map((o) => [o.slug, o.name.en]));
  const today = new Date().toISOString().slice(0, 10);

  const qs = (patch: Record<string, string | null>) => {
    const base = { view, q: filter.q, status: filter.status, group: filter.group, occasion: filter.occasion, closed: filter.includeClosed ? "1" : "", sort: view === "list" && sort !== "wedding" ? sort : "", dir: view === "list" && dir !== "asc" ? dir : "" };
    const p = new URLSearchParams(Object.entries(base).filter(([, v]) => v) as [string, string][]);
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    return `/admin/projects?${p}`;
  };

  return (
    <AdminPage>
      <PageTitle
        title="Projects"
        description={result.ok ? `${result.total} ${filter.includeClosed || filter.status ? "" : "open "}project${result.total === 1 ? "" : "s"}` : undefined}
        actions={
          <>
            <LinkButton variant="secondary" href="/admin/calendar">
              <CalendarDays aria-hidden /> Calendar
            </LinkButton>
            <LinkButton href="/admin/projects/new">
              <Plus aria-hidden /> New project
            </LinkButton>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form className="relative w-full max-w-xs" role="search">
          <input type="hidden" name="view" value={view} />
          {filter.occasion && <input type="hidden" name="occasion" value={filter.occasion} />}
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input name="q" defaultValue={filter.q} placeholder="Search names, code, city" aria-label="Search projects" className={`${inputClass} pl-9`} />
        </form>
        <div className="flex gap-0.5 rounded-lg border border-line-strong bg-surface p-0.5" role="group" aria-label="View">
          <Link href={qs({ view: "board" })} aria-current={view === "board" ? "page" : undefined} className={cn("flex h-7.5 items-center gap-1.5 rounded-md px-2.5 text-sm transition-colors", view === "board" ? "bg-primary-soft font-medium text-primary" : "text-fg-muted hover:text-fg")}>
            <LayoutGrid className="size-4" aria-hidden /> Board
          </Link>
          <Link href={qs({ view: "list" })} aria-current={view === "list" ? "page" : undefined} className={cn("flex h-7.5 items-center gap-1.5 rounded-md px-2.5 text-sm transition-colors", view === "list" ? "bg-primary-soft font-medium text-primary" : "text-fg-muted hover:text-fg")}>
            <List className="size-4" aria-hidden /> List
          </Link>
        </div>
        {view === "list" && (
          <form className="flex items-center gap-2">
            <input type="hidden" name="view" value="list" />
            {filter.q && <input type="hidden" name="q" value={filter.q} />}
            {filter.occasion && <input type="hidden" name="occasion" value={filter.occasion} />}
            <select name="status" defaultValue={filter.status} aria-label="Status" className={`${selectClass} w-48`}>
              <option value="">Open projects</option>
              {weddingStatuses.map((s) => (
                <option key={s} value={s}>
                  {statusMeta[s].label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-1.5 text-sm text-fg-muted">
              <input type="checkbox" name="closed" value="1" defaultChecked={filter.includeClosed} className="size-4 accent-primary" /> Include closed
            </label>
            <Button type="submit" variant="secondary">Apply</Button>
          </form>
        )}
        {filter.group && (
          <Link href={qs({ group: null })} className="inline-flex h-7 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-[0.82rem] font-medium text-primary hover:bg-primary-soft/70" aria-label={`Remove filter: ${attentionGroups.find((g) => g.key === filter.group)?.label ?? filter.group}`}>
            {attentionGroups.find((g) => g.key === filter.group)?.label ?? filter.group}
            <span aria-hidden>✕</span>
          </Link>
        )}
      </div>

      {offered.length > 1 && (
        <LinkTabs
          className="mb-4"
          label="Occasion"
          items={[{ href: qs({ occasion: null }), label: "All", active: !filter.occasion }, ...offered.map((o) => ({ href: qs({ occasion: o.slug }), label: o.name.en, active: filter.occasion === o.slug }))]}
        />
      )}

      {!result.ok ? (
        <ErrorBox title="Couldn't load projects" message={result.error} />
      ) : result.rows.length === 0 ? (
        <Card>
          <EmptyState icon={<FileText />} title={filtered ? "No matching projects" : "No projects yet"} description={filtered ? "Try a different search or clear the filters." : "Projects appear here when you convert a submitted form or create one manually."} action={filtered ? <LinkButton variant="secondary" href={`/admin/projects?view=${view}`}>Clear filters</LinkButton> : <LinkButton href="/admin/projects/new"><Plus aria-hidden /> New project</LinkButton>} />
        </Card>
      ) : view === "board" ? (
        <Board rows={result.rows} names={names} today={today} />
      ) : (
        <ListView rows={result.rows} names={names} today={today} sort={sort} dir={dir} sortHref={(k, d) => qs({ sort: k === "wedding" ? null : k, dir: d === "asc" ? null : d, page: null })} page={page} total={result.total} pageHref={(n) => qs({ page: n > 1 ? String(n) : null })} />
      )}
    </AdminPage>
  );
}

/** Occasion slug → name, without the wedding. */
type OccasionNames = Record<string, string>;

function couple(p: ProjectRow) {
  return projectTitle(p, p.customer?.full_name || p.code);
}

function Countdown({ date, today }: { date: string | null; today: string }) {
  if (!date) return <span className="text-fg-subtle">No date</span>;
  const d = daysUntil(date, today);
  return <span className={cn("tabular-nums", d <= 7 && d >= 0 && "font-medium text-primary", d < 0 && "text-fg-subtle")}>{d < 0 ? `${-d}d ago` : d === 0 ? "Today" : `in ${d}d`}</span>;
}

/** Board columns follow the "needs attention" groups so the board answers "what do I do next?". */
function Board({ rows, names, today }: { rows: ProjectRow[]; names: OccasionNames; today: string }) {
  const columns = attentionGroups.map((g) => ({ ...g, items: rows.filter((r) => g.statuses.includes(r.status)) }));
  const rest = rows.filter((r) => !attentionGroups.some((g) => g.statuses.includes(r.status)));
  if (rest.length) columns.push({ key: "closed", label: "Closed", statuses: [], owner: "customer", items: rest });

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex gap-3">
        {columns.map((col) => (
          <section key={col.key} className="w-72 shrink-0 rounded-xl bg-surface-2 p-2" aria-label={col.label}>
            <header className="flex items-center justify-between px-2 py-1.5">
              <h2 className="text-[0.82rem] font-medium">{col.label}</h2>
              <span className="text-xs text-fg-subtle tabular-nums">{col.items.length}</span>
            </header>
            <p className="px-2 pb-2 text-[0.7rem] text-fg-subtle">{col.owner === "you" ? "Your move" : "Waiting on customer"}</p>
            <ul className="space-y-2">
              {col.items.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/projects/${p.id}`} className="block rounded-lg border border-line bg-surface p-3 transition-[border-color,transform] hover:-translate-y-px hover:border-line-strong">
                    <p className="truncate text-sm font-medium">{couple(p)}</p>
                    <p className="mt-0.5 truncate text-xs text-fg-subtle">
                      {p.code}
                      {names[p.occasion] ? ` · ${names[p.occasion]}` : ""}
                      {p.city ? ` · ${p.city}` : ""}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                      <StatusBadge status={p.status} />
                      <Countdown date={p.wedding_date} today={today} />
                    </div>
                  </Link>
                </li>
              ))}
              {col.items.length === 0 && <li className="px-2 py-4 text-center text-xs text-fg-subtle">Nothing here</li>}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function ListView({ rows, names, today, sort, dir, sortHref, page, total, pageHref }: { rows: ProjectRow[]; names: OccasionNames; today: string; sort: ProjectSort; dir: "asc" | "desc"; sortHref: (k: string, d: "asc" | "desc") => string; page: number; total: number; pageHref: (n: number) => string }) {
  const sortProps = { current: sort, dir, href: sortHref };
  return (
    <Card>
      <Table minWidth="min-w-[820px]">
        <THead>
          <SortTh label="Couple" sortKey="code" {...sortProps} />
          <Th>Status</Th>
          <SortTh label="Wedding" sortKey="wedding" {...sortProps} />
          <SortTh label="Deadline" sortKey="deadline" {...sortProps} />
          <Th>Package</Th>
          <Th>Customer</Th>
          <SortTh label="Last change" sortKey="updated" {...sortProps} />
        </THead>
        <TBody>
          {rows.map((p) => (
            <Tr key={p.id}>
              <Td>
                <Link href={`/admin/projects/${p.id}`} className="font-medium hover:underline">
                  {couple(p)}
                </Link>
                <p className="text-xs text-fg-subtle">
                  {p.code}
                  {names[p.occasion] ? ` · ${names[p.occasion]}` : ""}
                </p>
              </Td>
              <Td>
                <StatusBadge status={p.status} />
              </Td>
              <Td className="whitespace-nowrap">
                {p.wedding_date ? formatDate(p.wedding_date) : "—"}
                <p className="text-xs">
                  <Countdown date={p.wedding_date} today={today} />
                </p>
              </Td>
              <Td className="whitespace-nowrap text-fg-muted">{p.delivery_deadline ? formatDate(p.delivery_deadline) : "—"}</Td>
              <Td className="text-fg-muted">{p.package?.name ?? "—"}</Td>
              <Td className="text-fg-muted">{p.customer?.full_name ?? "—"}</Td>
              <Td className="whitespace-nowrap text-fg-subtle">{formatDate(p.status_changed_at.slice(0, 10))}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
      <Pagination page={page} pageSize={PAGE} total={total} href={pageHref} />
    </Card>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
