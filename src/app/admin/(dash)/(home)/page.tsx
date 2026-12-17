import type { Metadata } from "next";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, Clock, Hourglass, IndianRupee, Plus, UserPlus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getDashboardExtras, getDashboardStats, type DashboardExtras, type DashboardStats } from "@/features/dashboard/queries";
import { attentionGroups, statusMeta, type WeddingStatus } from "@/lib/workflow";
import { daysUntil, formatDate, formatPaise } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Badge, Card, EmptyState, ErrorBox, LinkButton, SectionHeading } from "@/components/admin/ui";
import { GlowCard, StatNumber } from "@/components/admin/fx";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

export default async function OverviewPage() {
  const admin = await requireAdmin();
  // Two independent round-trips in parallel; the page renders once both are in (no skeleton swap).
  const [stats, extras] = await Promise.all([getDashboardStats(), getDashboardExtras()]);
  const today = new Date().toISOString().slice(0, 10);
  const first = admin.displayName.split(" ")[0];

  return (
    <AdminPage>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.82rem] text-fg-subtle">{formatDate(today)}</p>
          <h1 className="mt-0.5 text-[1.375rem] leading-tight font-semibold tracking-[-0.015em]">Welcome back, {first}</h1>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/admin/customers/new" variant="secondary">
            <UserPlus aria-hidden />
            New customer
          </LinkButton>
          <LinkButton href="/admin/projects/new">
            <Plus aria-hidden />
            New project
          </LinkButton>
        </div>
      </header>

      {!stats.ok ? (
        <ErrorBox title="Couldn't load dashboard data" message={stats.error}>
          <p className="mt-2 text-danger/85">Check that all migrations are applied (npm run db:push).</p>
        </ErrorBox>
      ) : (
        <Dashboard stats={stats.data} extras={extras.ok ? extras.data : null} extrasError={extras.ok ? null : extras.error} today={today} />
      )}
    </AdminPage>
  );
}

function Dashboard({ stats, extras, extrasError, today }: { stats: DashboardStats; extras: DashboardExtras | null; extrasError: string | null; today: string }) {
  const groups = attentionGroups.map((g) => ({ ...g, n: g.statuses.reduce((s, st) => s + (stats.by_status[st] ?? 0), 0) }));
  const yours = groups.filter((g) => g.owner === "you");
  const theirs = groups.filter((g) => g.owner === "customer");
  const yourTotal = yours.reduce((s, g) => s + g.n, 0);
  const month = new Date().toLocaleString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 7);
  const thisMonth = extras?.revenue_months.find((m) => m.month === month)?.paise ?? 0;
  const failures = extras ? extras.errors_24h + extras.failed_payments_7d + extras.failed_deliverables : 0;

  const kpis = [
    { label: "Active projects", value: stats.active_projects, href: "/admin/projects", icon: Activity },
    { label: "Waiting on you", value: yourTotal, href: "/admin/projects?view=list", icon: Clock, accent: yourTotal > 0 },
    { label: "Pending approvals", value: stats.pending_approvals, href: "/admin/projects?view=list&group=feedback", icon: CheckCircle2 },
    { label: "Pending payments", value: stats.pending_payments, href: "/admin/payments?filter=pending", icon: IndianRupee },
  ];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="group rounded-xl">
            <GlowCard className="h-full p-4 transition-colors group-hover:border-line-strong">
              <div className="flex items-center justify-between text-fg-subtle">
                <span className="text-[0.82rem]">{k.label}</span>
                <k.icon className={cn("size-4", k.accent && "text-primary")} aria-hidden />
              </div>
              <p className={cn("mt-2 text-[1.75rem] leading-none font-semibold tracking-tight", k.accent && "text-primary")}>
                <StatNumber value={k.value} />
              </p>
            </GlowCard>
          </Link>
        ))}
      </section>

      {/* Secondary numbers */}
      <dl className="flex flex-wrap gap-x-8 gap-y-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm">
        {[
          ["Revenue (net, all time)", formatPaise(stats.revenue_paise)],
          ["This month", formatPaise(thisMonth)],
          ["Customers", stats.customers.toLocaleString("en-IN")],
          ["Inquiries", stats.inquiries.toLocaleString("en-IN")],
          ["Forms awaiting customer", stats.forms_pending.toLocaleString("en-IN")],
          ["Completed", stats.completed_projects.toLocaleString("en-IN")],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-2">
            <dt className="text-fg-subtle">{k}</dt>
            <dd className="font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Your move */}
        <section aria-labelledby="attention-h" className="scroll-mt-20 lg:col-span-2" id="attention">
          <SectionHeading id="attention-h">Needs your action</SectionHeading>
          <Card>
            {yourTotal === 0 ? (
              <EmptyState compact icon={<CheckCircle2 />} title="All caught up" description="Nothing is waiting on you right now." />
            ) : (
              <ul className="divide-y divide-line">
                {yours
                  .filter((g) => g.n > 0)
                  .map((g) => (
                    <li key={g.key}>
                      <Link href={`/admin/projects?view=list&group=${g.key}`} className="group flex items-center gap-4 px-5 py-3 transition-colors hover:bg-surface-2">
                        <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-primary-soft px-1.5 text-sm font-semibold text-primary tabular-nums">{g.n}</span>
                        <span className="flex-1 text-sm">{g.label}</span>
                        <ArrowRight className="size-4 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </Card>
        </section>

        {/* Health */}
        <section aria-labelledby="health">
          <SectionHeading id="health">Needs checking</SectionHeading>
          <Card>
            {!extras ? (
              <p className="px-5 py-6 text-sm text-danger">{extrasError}</p>
            ) : failures === 0 ? (
              <EmptyState compact icon={<CheckCircle2 />} title="No failures" description="No errors in 24 hours, failed payments or failed deliverables." />
            ) : (
              <ul className="divide-y divide-line text-sm">
                <HealthRow n={extras.errors_24h} label="Errors in the last 24 hours" href="/admin/logs?level=error" />
                <HealthRow n={extras.failed_payments_7d} label="Failed payments, 7 days" href="/admin/payments" />
                <HealthRow n={extras.failed_deliverables} label="Failed deliverables" href="/admin/deliveries" />
              </ul>
            )}
          </Card>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="revenue" className="lg:col-span-2">
          <SectionHeading id="revenue">Net revenue · last 6 months</SectionHeading>
          <Card className="p-5">{extras ? <RevenueChart months={extras.revenue_months} current={month} /> : <p className="text-sm text-danger">{extrasError}</p>}</Card>
        </section>

        <section aria-labelledby="waiting">
          <SectionHeading id="waiting">Waiting on customers</SectionHeading>
          <Card>
            <ul className="divide-y divide-line">
              {theirs.map((g) => (
                <li key={g.key}>
                  <Link href={`/admin/projects?view=list&group=${g.key}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm transition-colors hover:bg-surface-2">
                    <span className={cn(g.n === 0 && "text-fg-subtle")}>{g.label}</span>
                    <Badge tone={g.n > 0 ? "warning" : "muted"}>{g.n}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Upcoming weddings · next 60 days" icon={<CalendarClock />} actions={<Link href="/admin/calendar" className="text-[0.82rem] text-primary hover:underline">Calendar</Link>}>
          {stats.upcoming.length === 0 ? (
            <EmptyState compact title="No weddings in the next 60 days" />
          ) : (
            <ul className="divide-y divide-line">
              {stats.upcoming.map((w) => {
                const d = daysUntil(w.wedding_date, today);
                return (
                  <li key={w.id}>
                    <Link href={`/admin/projects/${w.id}`} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-surface-2">
                      <div className={cn("w-12 shrink-0 text-center", d <= 7 ? "text-primary" : "text-fg")}>
                        <p className="text-lg leading-none font-semibold tabular-nums">{d}</p>
                        <p className="mt-0.5 text-[0.68rem] text-fg-subtle">{d === 1 ? "day" : "days"}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{coupleName(w.groom_name, w.bride_name, w.code)}</p>
                        <p className="truncate text-xs text-fg-subtle">
                          {formatDate(w.wedding_date)}
                          {w.city ? ` · ${w.city}` : ""} · {w.code}
                        </p>
                      </div>
                      <StatusBadge status={w.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Recently updated projects" icon={<Activity />} actions={<Link href="/admin/projects?view=list" className="text-[0.82rem] text-primary hover:underline">All projects</Link>}>
          {!extras || extras.recent.length === 0 ? (
            <EmptyState compact title="No projects yet" description="Projects appear here as you work on them." />
          ) : (
            <ul className="divide-y divide-line">
              {extras.recent.map((w) => (
                <li key={w.id}>
                  <Link href={`/admin/projects/${w.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{coupleName(w.groom_name, w.bride_name, w.code)}</p>
                      <p className="truncate text-xs text-fg-subtle">
                        {w.code} · updated {relTime(w.updated_at)}
                      </p>
                    </div>
                    {w.status in statusMeta && <StatusBadge status={w.status as WeddingStatus} />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent admin activity" icon={<Clock />} actions={<Link href="/admin/logs?actorType=admin" className="text-[0.82rem] text-primary hover:underline">Logs</Link>}>
          {!extras || extras.activity.length === 0 ? (
            <EmptyState compact title="No recent activity" />
          ) : (
            <ol className="divide-y divide-line">
              {extras.activity.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="size-1.5 shrink-0 rounded-full bg-fg-subtle/60" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">
                    {humanEvent(a.event)}
                    {a.message && <span className="text-fg-subtle"> · {a.message}</span>}
                  </span>
                  <time dateTime={a.created_at} className="shrink-0 text-xs text-fg-subtle tabular-nums">
                    {relTime(a.created_at)}
                  </time>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card title="Websites expiring · next 30 days" icon={<Hourglass />}>
          {stats.expiring.length === 0 ? (
            <EmptyState compact title="No websites expiring soon" />
          ) : (
            <ul className="divide-y divide-line">
              {stats.expiring.map((w) => (
                <li key={w.id}>
                  <Link href={`/admin/projects/${w.id}/site`} className="block px-5 py-3 transition-colors hover:bg-surface-2">
                    <p className="text-sm font-medium">{coupleName(w.groom_name, w.bride_name, w.code)}</p>
                    <p className="text-xs text-fg-subtle">
                      Expires {formatDate(w.expires_at)}
                      {w.slug ? ` · /w/${w.slug}` : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function HealthRow({ n, label, href }: { n: number; label: string; href: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2">
        {n > 0 ? <AlertTriangle className="size-4 text-danger" aria-hidden /> : <CheckCircle2 className="size-4 text-success" aria-hidden />}
        <span className="flex-1">{label}</span>
        <Badge tone={n > 0 ? "danger" : "muted"}>{n}</Badge>
      </Link>
    </li>
  );
}

/** Single-series bar chart: last 6 IST months, current month labelled, hover/focus tooltip, table for screen readers. */
function RevenueChart({ months, current }: { months: { month: string; paise: number }[]; current: string }) {
  const [y, m] = current.split("-").map(Number);
  const series = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (5 - i), 1));
    const key = d.toISOString().slice(0, 7);
    return { key, label: d.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }), paise: months.find((x) => x.month === key)?.paise ?? 0 };
  });
  const max = Math.max(...series.map((s) => s.paise));
  if (max === 0) return <EmptyState compact title="No payments received in the last 6 months" />;
  return (
    <figure>
      <div className="flex h-44 items-end gap-3 border-b border-line sm:gap-5" aria-hidden>
        {series.map((s) => {
          const h = Math.max(s.paise > 0 ? 3 : 0, Math.round((s.paise / max) * 100));
          const isCurrent = s.key === current;
          return (
            <div key={s.key} className="group relative flex h-full flex-1 flex-col items-center justify-end" tabIndex={0}>
              <span className="pointer-events-none absolute bottom-full mb-1 rounded-md bg-fg px-2 py-1 text-xs whitespace-nowrap text-surface opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                {s.label}: {formatPaise(s.paise)}
              </span>
              {isCurrent && s.paise > 0 && <span className="mb-1 text-xs font-medium text-fg tabular-nums group-hover:opacity-0">{formatPaise(s.paise)}</span>}
              <div className={cn("w-full max-w-12 rounded-t-[4px] bg-primary transition-opacity", !isCurrent && "opacity-55 group-hover:opacity-80")} style={{ height: `${h}%` }} />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-3 text-center text-xs text-fg-subtle sm:gap-5" aria-hidden>
        {series.map((s) => (
          <span key={s.key} className={cn("flex-1", s.key === current && "font-medium text-fg")}>
            {s.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Net revenue received per month</caption>
        <tbody>
          {series.map((s) => (
            <tr key={s.key}>
              <th scope="row">{s.label}</th>
              <td>{formatPaise(s.paise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function coupleName(groom: string | null, bride: string | null, fallback: string): string {
  if (groom && bride) return `${groom} & ${bride}`;
  return groom || bride || fallback;
}

const eventNames: Record<string, string> = {
  "admin.login": "Signed in",
  "admin.logout": "Signed out",
  "project.create": "Project created",
  "project.update": "Project updated",
  "project.status": "Project status changed",
  "customer.create": "Customer added",
  "customer.update": "Customer updated",
};
function humanEvent(e: string) {
  if (eventNames[e]) return eventNames[e];
  const s = e.replace(/[._]/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function relTime(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return formatDate(iso.slice(0, 10));
}
