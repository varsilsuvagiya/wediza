import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, LayoutGrid, List, Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listProjects, type ProjectRow } from "@/features/projects/queries";
import { attentionGroups, statusMeta, weddingStatuses } from "@/lib/workflow";
import { daysUntil, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Card, EmptyState, ErrorBox, inputClass, LinkButton, PageTitle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: PageProps<"/admin/projects">) {
  await requireAdmin();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const view = str("view") === "list" ? "list" : "board";
  const filter = { q: str("q"), status: str("status"), group: str("group"), includeClosed: str("closed") === "1" };
  const result = await listProjects(filter);
  const today = new Date().toISOString().slice(0, 10);

  const qs = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(Object.entries({ view, q: filter.q, status: filter.status, group: filter.group, closed: filter.includeClosed ? "1" : "" }).filter(([, v]) => v) as [string, string][]);
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    return `/admin/projects?${p}`;
  };

  return (
    <AdminPage className="max-w-[1400px]">
      <PageTitle
        title="Projects"
        description={result.ok ? `${result.rows.length} shown` : undefined}
        actions={
          <>
            <LinkButton variant="secondary" href="/admin/calendar">
              <CalendarDays className="size-4" aria-hidden /> Calendar
            </LinkButton>
            <LinkButton href="/admin/projects/new">
              <Plus className="size-4" aria-hidden /> New project
            </LinkButton>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form className="relative w-full max-w-xs" role="search">
          <input type="hidden" name="view" value={view} />
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/35" aria-hidden />
          <input name="q" defaultValue={filter.q} placeholder="Search names, code, city" aria-label="Search projects" className={`${inputClass} pl-9`} />
        </form>
        <div className="flex gap-1 rounded-lg border border-black/10 bg-white p-0.5">
          <Link href={qs({ view: "board" })} aria-current={view === "board" ? "page" : undefined} className={cn("flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm", view === "board" ? "bg-black/[0.06] font-medium" : "text-black/55")}>
            <LayoutGrid className="size-4" aria-hidden /> Board
          </Link>
          <Link href={qs({ view: "list" })} aria-current={view === "list" ? "page" : undefined} className={cn("flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm", view === "list" ? "bg-black/[0.06] font-medium" : "text-black/55")}>
            <List className="size-4" aria-hidden /> List
          </Link>
        </div>
        {view === "list" && (
          <form className="flex items-center gap-2">
            <input type="hidden" name="view" value="list" />
            {filter.q && <input type="hidden" name="q" value={filter.q} />}
            <select name="status" defaultValue={filter.status} aria-label="Status" className={`${inputClass} h-9 w-48`}>
              <option value="">Open projects</option>
              {weddingStatuses.map((s) => (
                <option key={s} value={s}>
                  {statusMeta[s].label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-1.5 text-sm text-black/60">
              <input type="checkbox" name="closed" value="1" defaultChecked={filter.includeClosed} className="accent-kumkum" /> Include closed
            </label>
            <button className="h-9 rounded-lg border border-black/10 bg-white px-3 text-sm">Apply</button>
          </form>
        )}
        {filter.group && (
          <Link href={qs({ group: null })} className="rounded-full bg-kumkum/[0.08] px-3 py-1 text-sm text-kumkum">
            {attentionGroups.find((g) => g.key === filter.group)?.label ?? filter.group} ✕
          </Link>
        )}
      </div>

      {!result.ok ? (
        <ErrorBox title="Couldn't load projects" message={result.error} />
      ) : result.rows.length === 0 ? (
        <Card>
          <EmptyState title="No projects" description="Projects appear here when you convert a submitted form or create one manually." action={<LinkButton href="/admin/projects/new">New project</LinkButton>} />
        </Card>
      ) : view === "board" ? (
        <Board rows={result.rows} today={today} />
      ) : (
        <ListView rows={result.rows} today={today} />
      )}
    </AdminPage>
  );
}

function couple(p: ProjectRow) {
  return p.groom_name && p.bride_name ? `${p.groom_name} & ${p.bride_name}` : p.groom_name || p.bride_name || p.customer?.full_name || p.code;
}

function Countdown({ date, today }: { date: string | null; today: string }) {
  if (!date) return <span className="text-black/35">No date</span>;
  const d = daysUntil(date, today);
  return <span className={cn(d <= 7 && d >= 0 && "font-medium text-kumkum", d < 0 && "text-black/40")}>{d < 0 ? `${-d}d ago` : d === 0 ? "Today" : `in ${d}d`}</span>;
}

/** Board columns follow the "needs attention" groups so the board answers "what do I do next?". */
function Board({ rows, today }: { rows: ProjectRow[]; today: string }) {
  const columns = attentionGroups.map((g) => ({ ...g, items: rows.filter((r) => g.statuses.includes(r.status)) }));
  const rest = rows.filter((r) => !attentionGroups.some((g) => g.statuses.includes(r.status)));
  if (rest.length) columns.push({ key: "closed", label: "Closed", statuses: [], owner: "customer", items: rest });

  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
      <div className="flex gap-3">
        {columns.map((col) => (
          <section key={col.key} className="w-72 shrink-0 rounded-xl bg-black/[0.03] p-2" aria-label={col.label}>
            <header className="flex items-center justify-between px-2 py-1.5">
              <h2 className="text-[0.82rem] font-medium">{col.label}</h2>
              <span className="text-xs text-black/45 tabular-nums">{col.items.length}</span>
            </header>
            <p className="px-2 pb-2 text-[0.7rem] text-black/40">{col.owner === "you" ? "Your move" : "Waiting on customer"}</p>
            <ul className="space-y-2">
              {col.items.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/projects/${p.id}`} className="block rounded-lg border border-black/[0.06] bg-white p-3 shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/15">
                    <p className="truncate text-sm font-medium">{couple(p)}</p>
                    <p className="mt-0.5 truncate text-xs text-black/50">
                      {p.code}
                      {p.city ? ` · ${p.city}` : ""}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                      <StatusBadge status={p.status} />
                      <Countdown date={p.wedding_date} today={today} />
                    </div>
                  </Link>
                </li>
              ))}
              {col.items.length === 0 && <li className="px-2 py-4 text-center text-xs text-black/35">Nothing here</li>}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function ListView({ rows, today }: { rows: ProjectRow[]; today: string }) {
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-black/[0.06] text-left text-xs text-black/50">
            <tr>
              <th className="px-5 py-2.5 font-medium">Couple</th>
              <th className="px-5 py-2.5 font-medium">Status</th>
              <th className="px-5 py-2.5 font-medium">Wedding</th>
              <th className="px-5 py-2.5 font-medium">Deadline</th>
              <th className="px-5 py-2.5 font-medium">Package</th>
              <th className="px-5 py-2.5 font-medium">Customer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.05]">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-black/[0.015]">
                <td className="px-5 py-3">
                  <Link href={`/admin/projects/${p.id}`} className="font-medium hover:underline">
                    {couple(p)}
                  </Link>
                  <p className="text-xs text-black/45">{p.code}</p>
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-5 py-3 whitespace-nowrap">
                  {p.wedding_date ? formatDate(p.wedding_date) : "—"}
                  <p className="text-xs">
                    <Countdown date={p.wedding_date} today={today} />
                  </p>
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-black/60">{p.delivery_deadline ? formatDate(p.delivery_deadline) : "—"}</td>
                <td className="px-5 py-3 text-black/60">{p.package?.name ?? "—"}</td>
                <td className="px-5 py-3 text-black/60">{p.customer?.full_name ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
