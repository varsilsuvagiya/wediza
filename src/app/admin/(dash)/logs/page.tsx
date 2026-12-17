import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getLog, listLogs, logStats, knownEvents, parseLogFilters, type LogDetail, type LogListRow } from "@/features/logs/queries";
import { changePair, logsHref, LEVEL_NAMES, ACTOR_TYPES } from "@/features/logs/filters";
import { AdminPage, Button, Card, EmptyState, PageTitle, inputClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Logs" };

const FILTER_KEYS = ["from", "to", "level", "event", "actor", "actorType", "entityType", "entityId", "request", "q"] as const;

const time = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Kolkata" });

const levelClass: Record<string, string> = {
  error: "bg-danger-soft text-danger ring-danger/20",
  warn: "bg-warning-soft text-warning ring-warning/20",
  info: "bg-info-soft text-info ring-info/15",
  debug: "bg-surface-2 text-fg-muted ring-line-strong",
};

function LevelBadge({ level }: { level: string }) {
  return <span className={cn("inline-block rounded px-1.5 py-0.5 text-[0.7rem] font-medium ring-1 ring-inset", levelClass[level])}>{level}</span>;
}

function actorLabel(r: Pick<LogListRow, "actor_type" | "actor_id" | "actor_name">) {
  if (r.actor_name) return r.actor_name;
  if (r.actor_id) return `${r.actor_type} · ${r.actor_id.slice(0, 12)}`;
  return r.actor_type;
}

export default async function LogsPage({ searchParams }: PageProps<"/admin/logs">) {
  await requireAdmin();
  const sp = await searchParams;
  const filters = parseLogFilters(sp);
  const current: Record<string, string | null> = Object.fromEntries(FILTER_KEYS.map((k) => [k, typeof sp[k] === "string" ? (sp[k] as string) : null]));
  const logId = Number(typeof sp.log === "string" ? sp.log : NaN);

  const filtered = FILTER_KEYS.some((k) => current[k]);
  const cursor = typeof sp.cursor === "string" ? sp.cursor : null;

  return (
    <AdminPage>
      <PageTitle title="Logs" description="What happened, who did it, and what failed. Sensitive values are redacted before they are stored." />

      {/* Widgets, rows and the drawer are sibling async components: their queries run in parallel and the
          page arrives complete (no skeleton swap; React holds a shown fallback for at least 300ms). */}
      <Widgets current={current} />

      <form method="get" action="/admin/logs" className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface p-4 sm:grid-cols-4 lg:grid-cols-6">
        <label className="text-xs text-fg-muted">From<input type="date" name="from" defaultValue={current.from ?? ""} className={inputClass} /></label>
        <label className="text-xs text-fg-muted">To<input type="date" name="to" defaultValue={current.to ?? ""} className={inputClass} /></label>
        <label className="text-xs text-fg-muted">Level
          <select name="level" defaultValue={current.level ?? ""} className={inputClass}>
            <option value="">Any</option>
            <option value="warn,error">Warnings + errors</option>
            {LEVEL_NAMES.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <label className="text-xs text-fg-muted">Event (end with * for prefix)<input name="event" list="log-events" defaultValue={current.event ?? ""} placeholder="order.update" className={inputClass} /></label>
        <EventOptions />
        <label className="text-xs text-fg-muted">Actor type
          <select name="actorType" defaultValue={current.actorType ?? ""} className={inputClass}>
            <option value="">Any</option>
            {ACTOR_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className="text-xs text-fg-muted">Actor id<input name="actor" defaultValue={current.actor ?? ""} className={inputClass} /></label>
        <label className="text-xs text-fg-muted">Entity type<input name="entityType" defaultValue={current.entityType ?? ""} placeholder="weddings" className={inputClass} /></label>
        <label className="text-xs text-fg-muted">Entity id<input name="entityId" defaultValue={current.entityId ?? ""} className={inputClass} /></label>
        <label className="text-xs text-fg-muted">Request id<input name="request" defaultValue={current.request ?? ""} className={inputClass} /></label>
        <label className="col-span-2 text-xs text-fg-muted">Search event or message<input name="q" defaultValue={current.q ?? ""} className={inputClass} /></label>
        <div className="flex items-end gap-2">
          <Button type="submit">Filter</Button>
          {filtered && <Link href="/admin/logs" className="h-10 content-center px-2 text-sm text-fg-muted hover:text-fg">Reset</Link>}
        </div>
      </form>

      <Results filters={filters} current={current} cursor={cursor} logId={logId} filtered={filtered} />

      {Number.isFinite(logId) && (
        <DetailDrawer id={logId} closeHref={logsHref({ ...current, cursor })} />
      )}
    </AdminPage>
  );
}

async function Widgets({ current }: { current: Record<string, string | null> }) {
  const stats = await logStats();
  const trend = stats.errors24h - stats.errorsPrev24h;
  const max = Math.max(1, ...stats.hourly.map((h) => h.n));
  return (
      <div className="wz-fade-in mb-6 grid gap-4 lg:grid-cols-3">
        <Card title="Errors, last 24 hours" actions={<Link href={logsHref({ level: "error" })} className="text-sm text-kumkum hover:underline">View</Link>}>
          <div className="p-5">
            <p className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold tabular-nums">{stats.errors24h}</span>
              <span className={cn("text-sm", trend > 0 ? "text-danger" : "text-fg-subtle")}>
                {trend === 0 ? "same as previous 24h" : `${trend > 0 ? "▲" : "▼"} ${Math.abs(trend)} vs previous 24h (${stats.errorsPrev24h})`}
              </span>
            </p>
            <div className="mt-4 flex h-14 items-end gap-[2px]" aria-hidden>
              {stats.hourly.map((h) => (
                <div
                  key={h.hour}
                  title={`${new Date(h.hour).toLocaleTimeString("en-IN", { hour: "numeric", timeZone: "Asia/Kolkata" })}: ${h.n} error${h.n === 1 ? "" : "s"}`}
                  className="flex h-full flex-1 items-end hover:bg-surface-2"
                >
                  <div className={cn("w-full rounded-t-[4px]", h.n ? "bg-danger" : "bg-surface-3")} style={{ height: h.n ? `${Math.max(8, (h.n / max) * 100)}%` : "2px" }} />
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[0.7rem] text-fg-subtle"><span>24h ago</span><span>now</span></div>
            <table className="sr-only">
              <caption>Errors per hour, last 24 hours</caption>
              <tbody>{stats.hourly.map((h) => <tr key={h.hour}><td>{time(h.hour)}</td><td>{h.n}</td></tr>)}</tbody>
            </table>
          </div>
        </Card>

        <Card title="Top failing events, 7 days">
          {stats.topFailing.length === 0 ? <p className="p-5 text-sm text-fg-subtle">Nothing failing.</p> : (
            <ul className="divide-y divide-line text-sm">
              {stats.topFailing.map((t) => (
                <li key={t.event}>
                  <Link href={logsHref({ event: t.event })} className="flex items-center justify-between gap-3 px-5 py-2 hover:bg-surface-2">
                    <span className="truncate font-mono text-[0.8rem]">{t.event}</span>
                    <span className="shrink-0 tabular-nums text-fg-muted">{t.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent failed logins, 7 days" actions={<Link href={logsHref({ event: "admin.login_*" })} className="text-sm text-kumkum hover:underline">All</Link>}>
          {stats.failedLogins.length === 0 ? <p className="p-5 text-sm text-fg-subtle">No failed logins.</p> : (
            <ul className="divide-y divide-line text-sm">
              {stats.failedLogins.map((f) => (
                <li key={f.id}>
                  <Link href={logsHref({ ...current, log: String(f.id) })} className="flex items-center justify-between gap-3 px-5 py-2 hover:bg-surface-2">
                    <span className="text-fg-muted">{time(f.created_at)}</span>
                    <span className="font-mono text-xs text-fg-subtle">{f.ip ?? "—"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
  );
}

async function EventOptions() {
  const events = await knownEvents();
  return <datalist id="log-events">{events.map((e) => <option key={e} value={e} />)}</datalist>;
}

async function Results({ filters, current, cursor, logId, filtered }: { filters: ReturnType<typeof parseLogFilters>; current: Record<string, string | null>; cursor: string | null; logId: number; filtered: boolean }) {
  const { rows, next } = await listLogs(filters);
  return (
    <div className="wz-fade-in">
      <Card>
        {rows.length === 0 ? <EmptyState title="No log entries" description={filtered ? "Nothing matches these filters." : "Events appear here as people use the site."} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-left text-xs text-fg-subtle">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Time (IST)</th><th className="px-4 py-2.5 font-medium">Level</th><th className="px-4 py-2.5 font-medium">Event</th>
                  <th className="px-4 py-2.5 font-medium">Message</th><th className="px-4 py-2.5 font-medium">Actor</th><th className="px-4 py-2.5 font-medium">Entity</th><th className="px-4 py-2.5 text-right font-medium">ms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className={cn("hover:bg-surface-2", logId === r.id && "bg-surface-2")}>
                    <td className="px-4 py-2 whitespace-nowrap text-fg-muted"><Link href={logsHref({ ...current, cursor, log: String(r.id) })} className="hover:underline">{time(r.created_at)}</Link></td>
                    <td className="px-4 py-2"><LevelBadge level={r.level} /></td>
                    <td className="px-4 py-2 font-mono text-[0.8rem]">{r.event}</td>
                    <td className="max-w-[28ch] truncate px-4 py-2 text-fg-muted" title={r.message ?? undefined}>{r.message}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-fg-muted">{actorLabel(r)}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-fg-muted">{r.entity_type ? `${r.entity_type}${r.entity_id ? ` · ${r.entity_id.slice(0, 8)}` : ""}` : ""}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-fg-muted">{r.duration_ms ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <nav className="mt-4 flex justify-end gap-3 text-sm" aria-label="Pages">
        {filters.cursor && <Link href={logsHref(current)} className="rounded-lg px-3 py-1.5 text-fg-muted hover:bg-surface-3">← Newest</Link>}
        {next && <Link href={logsHref({ ...current, cursor: next })} className="rounded-lg bg-ink px-3 py-1.5 text-white">Older →</Link>}
      </nav>

    </div>
  );
}

async function DetailDrawer({ id, closeHref }: { id: number; closeHref: string }) {
  const detail = await getLog(id);
  return detail ? <Drawer row={detail} closeHref={closeHref} /> : null;
}

function Drawer({ row, closeHref }: { row: LogDetail; closeHref: string }) {
  const meta = row.meta ?? {};
  const changes = meta.changes && typeof meta.changes === "object" ? (meta.changes as Record<string, [unknown, unknown]>) : null;
  const rest = Object.fromEntries(Object.entries(meta).filter(([k]) => k !== "changes"));
  const fmt = (v: unknown) => (v == null ? "—" : typeof v === "string" ? v : JSON.stringify(v));
  return (
    <>
      <Link href={closeHref} aria-label="Close details" className="fixed inset-0 z-40 bg-fg/20" />
      <aside role="dialog" aria-label="Log entry" className="fixed inset-y-0 right-0 z-50 w-full max-w-xl overflow-y-auto border-l border-line bg-surface shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-surface px-5 py-3.5">
          <div className="flex items-center gap-2"><LevelBadge level={row.level} /><span className="font-mono text-sm">{row.event}</span></div>
          <Link href={closeHref} className="text-sm text-fg-muted hover:text-fg">Close ✕</Link>
        </div>
        <div className="space-y-5 p-5 text-sm">
          {row.message && <p className="whitespace-pre-wrap break-words">{row.message}</p>}
          <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1.5">
            {[
              ["Time", time(row.created_at)],
              ["Actor", actorLabel(row)],
              ["Actor id", row.actor_id],
              ["Entity", row.entity_type ? `${row.entity_type} ${row.entity_id ?? ""}` : null],
              ["Route", row.route],
              ["Request id", row.request_id],
              ["Duration", row.duration_ms != null ? `${row.duration_ms} ms` : null],
              ["IP (truncated)", row.ip],
              ["User agent", row.user_agent],
              ["Digest", row.digest],
            ].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="contents"><dt className="text-fg-subtle">{k}</dt><dd className="break-all font-mono text-[0.8rem]">{v}</dd></div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            {row.request_id && <Link href={logsHref({ request: row.request_id })} className="rounded-lg border border-line-strong px-3 py-1.5 hover:bg-surface-2">All events in this request</Link>}
            {row.actor_id && <Link href={logsHref({ actor: row.actor_id })} className="rounded-lg border border-line-strong px-3 py-1.5 hover:bg-surface-2">This user’s timeline</Link>}
            {row.entity_type && row.entity_id && <Link href={logsHref({ entityType: row.entity_type, entityId: row.entity_id })} className="rounded-lg border border-line-strong px-3 py-1.5 hover:bg-surface-2">This record’s history</Link>}
          </div>
          {changes && Object.keys(changes).length > 0 && (
            <section>
              <h3 className="mb-2 font-medium">Changes</h3>
              <table className="w-full text-[0.8rem]">
                <thead className="text-left text-fg-subtle"><tr><th className="py-1 pr-2 font-medium">Field</th><th className="py-1 pr-2 font-medium">Before</th><th className="py-1 font-medium">After</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {Object.entries(changes).map(([k, v]) => { const [b, a] = changePair(v); return (
                    <tr key={k}><td className="py-1 pr-2 font-mono">{k}</td><td className="py-1 pr-2 break-all text-danger/80 line-through decoration-red-300">{fmt(b)}</td><td className="py-1 break-all text-success">{fmt(a)}</td></tr>
                  ); })}
                </tbody>
              </table>
            </section>
          )}
          {Object.keys(rest).length > 0 && (
            <section><h3 className="mb-2 font-medium">Meta (redacted)</h3><pre className="overflow-x-auto rounded-lg bg-surface-2 p-3 text-[0.75rem]">{JSON.stringify(rest, null, 2)}</pre></section>
          )}
          {row.stack && (
            <section><h3 className="mb-2 font-medium">Stack trace</h3><pre className="overflow-x-auto rounded-lg bg-surface-2 p-3 text-[0.72rem] leading-relaxed">{row.stack}</pre></section>
          )}
        </div>
      </aside>
    </>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
