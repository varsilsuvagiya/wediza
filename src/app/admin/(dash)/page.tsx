import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardBodySkeleton } from "@/components/admin/skeletons";
import Link from "next/link";
import { AlertTriangle, CalendarClock, Hourglass } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats, type DashboardStats } from "@/features/dashboard/queries";
import { attentionGroups } from "@/lib/workflow";
import { daysUntil, formatDate, formatPaise } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const admin = await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="wz-fade-in w-full px-5 py-8 sm:px-8 xl:px-10">
      <header>
        <p className="text-sm text-black/45">{formatDate(today)}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Welcome back, {admin.displayName}</h1>
      </header>
      {/* The greeting shows immediately; the stats stream in. */}
      <Suspense fallback={<DashboardBodySkeleton />}>
        <DashboardData today={today} />
      </Suspense>
    </main>
  );
}

async function DashboardData({ today }: { today: string }) {
  const result = await getDashboardStats();
  if (result.ok) return <div className="wz-fade-in"><Dashboard stats={result.data} today={today} /></div>;
  return (
    <div role="alert" className="mt-8 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
      <AlertTriangle className="size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-medium">Couldn&apos;t load dashboard data.</p>
        <p className="mt-1 text-red-700/80">{result.error}</p>
        <p className="mt-2 text-red-700/80">Check that all migrations are applied (npm run db:push).</p>
      </div>
    </div>
  );
}

function Dashboard({ stats, today }: { stats: DashboardStats; today: string }) {
  const metrics = [
    { label: "Active projects", value: stats.active_projects },
    { label: "Pending approvals", value: stats.pending_approvals },
    { label: "Pending payments", value: stats.pending_payments },
    { label: "Forms awaiting customer", value: stats.forms_pending },
    { label: "Customers", value: stats.customers },
    { label: "Inquiries", value: stats.inquiries },
    { label: "Completed", value: stats.completed_projects },
    { label: "Revenue (net)", value: formatPaise(stats.revenue_paise) },
  ];

  return (
    <>
      {/* Needs attention */}
      <section className="mt-8" aria-labelledby="attention">
        <h2 id="attention" className="text-sm font-medium text-black/55">
          Needs attention
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {attentionGroups.map((g) => {
            const n = g.statuses.reduce((sum, s) => sum + (stats.by_status[s] ?? 0), 0);
            return (
              <Link
                key={g.key}
                href={`/admin/projects?view=list&group=${g.key}`}
                className={cn(
                  "rounded-xl border bg-white p-4 transition-colors hover:border-black/20",
                  n > 0 && g.owner === "you" ? "border-kumkum/25" : "border-black/[0.06]",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[0.7rem] font-medium",
                      g.owner === "you" ? "bg-kumkum/[0.08] text-kumkum" : "bg-black/[0.05] text-black/55",
                    )}
                  >
                    {g.owner === "you" ? "Your move" : "Waiting on customer"}
                  </span>
                  <span className={cn("text-2xl font-semibold tabular-nums", n === 0 && "text-black/25")}>{n}</span>
                </div>
                <p className="mt-3 text-sm">{g.label}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Metrics */}
      <section className="mt-8" aria-labelledby="metrics">
        <h2 id="metrics" className="text-sm font-medium text-black/55">
          At a glance
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.06] lg:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label} className="bg-white p-4">
              <dt className="text-xs text-black/50">{m.label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{m.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Upcoming weddings */}
        <section className="rounded-xl border border-black/[0.06] bg-white" aria-labelledby="upcoming">
          <div className="flex items-center gap-2 border-b border-black/[0.06] px-5 py-3.5">
            <CalendarClock className="size-4 text-black/45" aria-hidden />
            <h2 id="upcoming" className="text-sm font-medium">
              Upcoming weddings · next 60 days
            </h2>
          </div>
          {stats.upcoming.length === 0 ? (
            <Empty text="No weddings in the next 60 days." />
          ) : (
            <ul className="divide-y divide-black/[0.05]">
              {stats.upcoming.map((w) => {
                const d = daysUntil(w.wedding_date, today);
                return (
                  <li key={w.id}>
                    <Link href={`/admin/projects/${w.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-black/[0.015]">
                    <div className={cn("w-14 shrink-0 text-center", d <= 7 && "text-kumkum")}>
                      <p className="text-lg font-semibold tabular-nums">{d}</p>
                      <p className="text-[0.68rem] text-black/45">{d === 1 ? "day" : "days"}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{coupleName(w.groom_name, w.bride_name, w.code)}</p>
                      <p className="truncate text-xs text-black/50">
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
        </section>

        {/* Expiry alerts */}
        <section className="rounded-xl border border-black/[0.06] bg-white" aria-labelledby="expiring">
          <div className="flex items-center gap-2 border-b border-black/[0.06] px-5 py-3.5">
            <Hourglass className="size-4 text-black/45" aria-hidden />
            <h2 id="expiring" className="text-sm font-medium">
              Websites expiring · next 30 days
            </h2>
          </div>
          {stats.expiring.length === 0 ? (
            <Empty text="No websites expiring soon." />
          ) : (
            <ul className="divide-y divide-black/[0.05]">
              {stats.expiring.map((w) => (
                <li key={w.id}>
                  <Link href={`/admin/projects/${w.id}`} className="block px-5 py-3 hover:bg-black/[0.015]">
                  <p className="text-sm font-medium">{coupleName(w.groom_name, w.bride_name, w.code)}</p>
                  <p className="text-xs text-black/50">
                    Expires {formatDate(w.expires_at)}
                    {w.slug ? ` · /w/${w.slug}` : ""}
                  </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function coupleName(groom: string | null, bride: string | null, fallback: string): string {
  if (groom && bride) return `${groom} & ${bride}`;
  return groom || bride || fallback;
}

function Empty({ text }: { text: string }) {
  return <p className="px-5 py-10 text-center text-sm text-black/45">{text}</p>;
}
