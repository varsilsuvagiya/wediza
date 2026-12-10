import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SkeletonStatRow, SkeletonTable } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { formatPaise } from "@/lib/format";
import { AdminPage, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Payments" };

const filters = { all: "All", received: "Received", pending: "Awaiting payment", refunds: "Refunds" } as const;
type Filter = keyof typeof filters;

export default async function PaymentsPage({ searchParams }: PageProps<"/admin/payments">) {
  await requireAdmin();
  const f = String((await searchParams).filter ?? "all");
  const filter: Filter = f in filters ? (f as Filter) : "all";

  return (
    <AdminPage>
      <PageTitle title="Payments" />
      {/* Title and filter tabs render immediately; totals and rows stream in. */}
      <Suspense fallback={<SkeletonStatRow count={4} className="mb-6" />}>
        <PaymentTotals />
      </Suspense>
      <nav className="mb-4 flex gap-1" aria-label="Filter">
        {(Object.keys(filters) as Filter[]).map((k) => (
          <Link key={k} href={`/admin/payments?filter=${k}`} aria-current={k === filter ? "page" : undefined} className={cn("rounded-lg px-3 py-1.5 text-sm", k === filter ? "bg-ink text-white" : "text-black/60 hover:bg-black/[0.04]")}>{filters[k]}</Link>
        ))}
      </nav>
      <Suspense key={filter} fallback={<SkeletonTable rows={10} cols={6} twoLine />}>
        <PaymentRows filter={filter} />
      </Suspense>
    </AdminPage>
  );
}

async function PaymentTotals() {
  const [orders, allPays] = await Promise.all([
    sql<{ total_paise: number; status: string }[]>`select total_paise, status::text as status from orders where status <> 'cancelled'`,
    sql<{ amount_paise: number; refunded_paise: number; status: string; paid_at: string | null }[]>`select amount_paise, refunded_paise, status::text as status, paid_at from payments`,
  ]);
  const done = ["captured", "partially_refunded", "refunded"];
  const received = allPays.filter((p) => done.includes(p.status)).reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const month = new Date().toISOString().slice(0, 7);
  const thisMonth = allPays.filter((p) => done.includes(p.status) && (p.paid_at ?? "").startsWith(month)).reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const booked = orders.reduce((s, o) => s + o.total_paise, 0);
  return (
      <dl className="wz-fade-in mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.06] sm:grid-cols-4">
        {[["Received (net)", formatPaise(received)], ["This month", formatPaise(thisMonth)], ["Booked (quotes)", formatPaise(booked)], ["Outstanding", formatPaise(Math.max(0, booked - received))]].map(([k, v]) => (
          <div key={k} className="bg-white p-4"><dt className="text-xs text-black/50">{k}</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{v}</dd></div>
        ))}
      </dl>
  );
}

async function PaymentRows({ filter }: { filter: Filter }) {
  const where =
    filter === "received" ? sql`where p.status in ('captured', 'partially_refunded')`
    : filter === "pending" ? sql`where p.status = 'created'`
    : filter === "refunds" ? sql`where p.refunded_paise > 0`
    : sql``;
  const data = await sql`
      select p.id, p.purpose::text as purpose, p.amount_paise, p.refunded_paise, p.status::text as status, p.method, p.receipt_no, p.paid_at, p.created_at,
        json_build_object('wedding', json_build_object('id', w.id, 'code', w.code, 'groom_name', w.groom_name, 'bride_name', w.bride_name,
          'customer', json_build_object('full_name', c.full_name))) as "order"
      from payments p
      join orders o on o.id = p.order_id
      join weddings w on w.id = o.wedding_id
      join customers c on c.id = w.customer_id
      ${where}
      order by p.created_at desc
      limit 300`;
  const rows = data as unknown as { id: string; purpose: string; amount_paise: number; refunded_paise: number; status: string; method: string | null; receipt_no: string | null; paid_at: string | null; created_at: string; order: { wedding: { id: string; code: string; groom_name: string | null; bride_name: string | null; customer: { full_name: string } } } }[];
  return (
    <div className="wz-fade-in">
      <Card>
        {rows.length === 0 ? (
          <EmptyState title="No payments" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-black/[0.06] text-left text-xs text-black/50">
                <tr><th className="px-5 py-2.5 font-medium">Receipt</th><th className="px-5 py-2.5 font-medium">Project</th><th className="px-5 py-2.5 font-medium">Type</th><th className="px-5 py-2.5 text-right font-medium">Amount</th><th className="px-5 py-2.5 font-medium">Status</th><th className="px-5 py-2.5 font-medium">Date</th></tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {rows.map((p) => {
                  const w = p.order.wedding;
                  return (
                    <tr key={p.id}>
                      <td className="px-5 py-3 text-black/60">{p.receipt_no}</td>
                      <td className="px-5 py-3"><Link href={`/admin/projects/${w.id}/billing`} className="font-medium hover:underline">{w.groom_name && w.bride_name ? `${w.groom_name} & ${w.bride_name}` : w.customer.full_name}</Link><p className="text-xs text-black/45">{w.code}</p></td>
                      <td className="px-5 py-3 capitalize text-black/60">{p.purpose}{p.method ? ` · ${p.method.replace("_", " ")}` : ""}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatPaise(p.amount_paise)}{p.refunded_paise ? <span className="block text-xs text-red-600">−{formatPaise(p.refunded_paise)}</span> : null}</td>
                      <td className="px-5 py-3 text-black/60">{{ created: "Awaiting", captured: "Received", failed: "Cancelled", refunded: "Refunded", partially_refunded: "Part refunded", authorized: "Authorised" }[p.status] ?? p.status}</td>
                      <td className="px-5 py-3 whitespace-nowrap text-black/60">{new Date(p.paid_at ?? p.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

