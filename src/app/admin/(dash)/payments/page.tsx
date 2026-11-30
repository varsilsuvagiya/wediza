import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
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
  const db = await createClient();

  let q = db
    .from("payments")
    .select("id, purpose, amount_paise, refunded_paise, status, method, receipt_no, paid_at, created_at, order:orders(wedding:weddings(id, code, groom_name, bride_name, customer:customers(full_name)))")
    .order("created_at", { ascending: false })
    .limit(300);
  if (filter === "received") q = q.in("status", ["captured", "partially_refunded"]);
  if (filter === "pending") q = q.eq("status", "created");
  if (filter === "refunds") q = q.gt("refunded_paise", 0);
  const [{ data }, { data: orders }] = await Promise.all([q, db.from("orders").select("total_paise, status").neq("status", "cancelled")]);

  const rows = (data ?? []) as unknown as { id: string; purpose: string; amount_paise: number; refunded_paise: number; status: string; method: string | null; receipt_no: string | null; paid_at: string | null; created_at: string; order: { wedding: { id: string; code: string; groom_name: string | null; bride_name: string | null; customer: { full_name: string } } } }[];
  const { data: allPays } = await db.from("payments").select("amount_paise, refunded_paise, status, paid_at");
  const received = (allPays ?? []).filter((p) => ["captured", "partially_refunded", "refunded"].includes(p.status)).reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const month = new Date().toISOString().slice(0, 7);
  const thisMonth = (allPays ?? []).filter((p) => ["captured", "partially_refunded", "refunded"].includes(p.status) && (p.paid_at ?? "").startsWith(month)).reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const booked = (orders ?? []).reduce((s, o) => s + o.total_paise, 0);

  return (
    <AdminPage>
      <PageTitle title="Payments" />
      <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.06] sm:grid-cols-4">
        {[["Received (net)", formatPaise(received)], ["This month", formatPaise(thisMonth)], ["Booked (quotes)", formatPaise(booked)], ["Outstanding", formatPaise(Math.max(0, booked - received))]].map(([k, v]) => (
          <div key={k} className="bg-white p-4"><dt className="text-xs text-black/50">{k}</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <nav className="mb-4 flex gap-1" aria-label="Filter">
        {(Object.keys(filters) as Filter[]).map((k) => (
          <Link key={k} href={`/admin/payments?filter=${k}`} aria-current={k === filter ? "page" : undefined} className={cn("rounded-lg px-3 py-1.5 text-sm", k === filter ? "bg-ink text-white" : "text-black/60 hover:bg-black/[0.04]")}>{filters[k]}</Link>
        ))}
      </nav>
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
    </AdminPage>
  );
}
