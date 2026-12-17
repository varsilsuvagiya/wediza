import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { calendarItems, type CalendarItem } from "@/features/projects/queries";
import { monthGrid, parseMonth, shiftMonth } from "@/lib/calendar";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, ErrorBox, LinkButton, PageTitle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Calendar" };

const kindStyle: Record<CalendarItem["kind"], string> = {
  wedding: "bg-kumkum text-white",
  event: "bg-kumkum/[0.09] text-kumkum",
  deadline: "bg-warning-soft text-warning",
};

export default async function CalendarPage({ searchParams }: PageProps<"/admin/calendar">) {
  await requireAdmin();
  const sp = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const { year, month } = parseMonth(typeof sp.m === "string" ? sp.m : undefined, today);
  const grid = monthGrid(year, month);
  const result = await calendarItems(grid.from, grid.to);
  const label = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));

  const byDate = new Map<string, CalendarItem[]>();
  if (result.ok) {
    const order = { wedding: 0, event: 1, deadline: 2 };
    for (const item of [...result.items].sort((a, b) => order[a.kind] - order[b.kind] || (a.time ?? "").localeCompare(b.time ?? ""))) {
      byDate.set(item.date, [...(byDate.get(item.date) ?? []), item]);
    }
  }
  const monthItems = grid.days.filter((d) => d.inMonth && byDate.has(d.date));

  return (
    <AdminPage>
      <PageTitle
        title="Calendar"
        actions={
          <div className="flex items-center gap-2">
            <LinkButton variant="secondary" href={`/admin/calendar?m=${shiftMonth(year, month, -1)}`} aria-label="Previous month">
              <ChevronLeft className="size-4" />
            </LinkButton>
            <span className="w-36 text-center text-sm font-medium">{label}</span>
            <LinkButton variant="secondary" href={`/admin/calendar?m=${shiftMonth(year, month, 1)}`} aria-label="Next month">
              <ChevronRight className="size-4" />
            </LinkButton>
            <LinkButton variant="ghost" href="/admin/calendar">
              Today
            </LinkButton>
          </div>
        }
      />
      <div className="mb-3 flex gap-4 text-xs text-fg-muted">
        {(["wedding", "event", "deadline"] as const).map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-sm", kindStyle[k])} /> {{ wedding: "Wedding day", event: "Function", deadline: "Delivery deadline" }[k]}
          </span>
        ))}
      </div>

      {!result.ok && <ErrorBox title="Couldn't load calendar" message={result.error} />}

      {/* Month grid (tablet and up) */}
      <Card className="hidden overflow-hidden md:block">
        <div className="grid grid-cols-7 border-b border-line text-xs text-fg-subtle">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="px-2 py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {grid.days.map((d) => {
            const items = byDate.get(d.date) ?? [];
            return (
              <div key={d.date} className={cn("min-h-28 border-r border-b border-line p-1.5 [&:nth-child(7n)]:border-r-0", !d.inMonth && "bg-surface-2")}>
                <p className={cn("mb-1 text-xs", d.date === today ? "inline-grid size-6 place-items-center rounded-full bg-primary-soft font-medium text-primary" : d.inMonth ? "text-fg-muted" : "text-fg-subtle")}>{Number(d.date.slice(8))}</p>
                <ul className="space-y-1">
                  {items.slice(0, 4).map((i) => (
                    <li key={i.id}>
                      <Link href={`/admin/projects/${i.projectId}`} title={i.title} className={cn("block truncate rounded px-1.5 py-0.5 text-[0.7rem]", kindStyle[i.kind])}>
                        {i.time ? `${i.time} ` : ""}
                        {i.title}
                      </Link>
                    </li>
                  ))}
                  {items.length > 4 && <li className="px-1.5 text-[0.7rem] text-fg-subtle">+{items.length - 4} more</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Agenda (mobile) */}
      <Card className="md:hidden">
        {monthItems.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-fg-subtle">Nothing scheduled this month.</p>
        ) : (
          <ul className="divide-y divide-line">
            {monthItems.map((d) => (
              <li key={d.date} className="px-5 py-3">
                <p className="text-xs font-medium text-fg-muted">{formatDate(d.date)}</p>
                <ul className="mt-1.5 space-y-1">
                  {byDate.get(d.date)!.map((i) => (
                    <li key={i.id}>
                      <Link href={`/admin/projects/${i.projectId}`} className={cn("block rounded px-2 py-1 text-sm", kindStyle[i.kind])}>
                        {i.time ? `${i.time} · ` : ""}
                        {i.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
