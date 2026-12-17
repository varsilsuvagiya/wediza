import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { formatPaise } from "@/lib/format";
import { AdminPage, Badge, Card, EmptyState, LinkTabs, PageTitle, Pagination, SortTh, Table, TBody, Td, Th, THead, Tr, type Tone } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Payments" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

const filters = { all: "All", received: "Received", pending: "Awaiting payment", refunds: "Refunds" } as const;
type Filter = keyof typeof filters;
const PAGE = 50;
const sorts = { date: "coalesce(p.paid_at, p.created_at)", amount: "p.amount_paise" } as const;
type Sort = keyof typeof sorts;

const statusLabel: Record<string, [string, Tone]> = {
  created: ["Awaiting", "warning"],
  authorized: ["Authorised", "info"],
  captured: ["Received", "success"],
  failed: ["Cancelled", "muted"],
  refunded: ["Refunded", "neutral"],
  partially_refunded: ["Part refunded", "neutral"],
};

type Row = {
  id: string; purpose: string; amount_paise: number; refunded_paise: number; status: string; method: string | null; receipt_no: string | null;
  paid_at: string | null; created_at: string; wedding_id: string; code: string; groom_name: string | null; bride_name: string | null; full_name: string; total: number;
};

export default async function PaymentsPage({ searchParams }: PageProps<"/admin/payments">) {
  await requireAdmin();
  const sp = await searchParams;
  const f = String(sp.filter ?? "all");
  const filter: Filter = f in filters ? (f as Filter) : "all";
  const sort: Sort = sp.sort === "amount" ? "amount" : "date";
  const dir = sp.dir === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(sp.page) || 1);

  const where =
    filter === "received" ? sql`where p.status in ('captured', 'partially_refunded')`
    : filter === "pending" ? sql`where p.status = 'created'`
    : filter === "refunds" ? sql`where p.refunded_paise > 0`
    : sql``;

  // Totals are summed in Postgres (previously every order and payment row was loaded and summed in JS).
  // Totals and the page of rows are independent: one parallel round-trip, one render.
  const [[totals], rows] = await Promise.all([
    sql<{ received: number; this_month: number; booked: number }[]>`
      select
        (select coalesce(sum(amount_paise - refunded_paise), 0)::bigint from payments
          where status in ('captured', 'partially_refunded', 'refunded')) as received,
        (select coalesce(sum(amount_paise - refunded_paise), 0)::bigint from payments
          where status in ('captured', 'partially_refunded', 'refunded')
            and paid_at >= date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata') as this_month,
        (select coalesce(sum(total_paise), 0)::bigint from orders where status <> 'cancelled') as booked`,
    sql<Row[]>`
      select p.id, p.purpose::text as purpose, p.amount_paise, p.refunded_paise, p.status::text as status, p.method, p.receipt_no, p.paid_at, p.created_at,
             w.id as wedding_id, w.code, w.groom_name, w.bride_name, c.full_name, count(*) over()::int as total
        from payments p
        join orders o on o.id = p.order_id
        join weddings w on w.id = o.wedding_id
        join customers c on c.id = w.customer_id
        ${where}
       order by ${sql.unsafe(sorts[sort])} ${sql.unsafe(dir)}, p.id
       limit ${PAGE} offset ${(page - 1) * PAGE}`,
  ]);
  const total = rows[0]?.total ?? 0;

  const qs = (o: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { filter: filter === "all" ? undefined : filter, sort: sort === "date" ? undefined : sort, dir: dir === "desc" ? undefined : dir, page: undefined as number | undefined, ...o };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") p.set(k, String(v));
    const s = p.toString();
    return `/admin/payments${s ? `?${s}` : ""}`;
  };

  const kpis = [
    ["Received (net)", formatPaise(totals.received)],
    ["This month", formatPaise(totals.this_month)],
    ["Booked (quotes)", formatPaise(totals.booked)],
    ["Outstanding", formatPaise(Math.max(0, totals.booked - totals.received))],
  ];

  return (
    <AdminPage>
      <PageTitle title="Payments" description="Status changes only through the Razorpay webhook. Refunds are issued in the Razorpay dashboard." />
      <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
        {kpis.map(([k, v]) => (
          <div key={k} className="bg-surface px-5 py-4">
            <dt className="text-[0.82rem] text-fg-subtle">{k}</dt>
            <dd className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <LinkTabs
        label="Filter payments"
        className="mb-3"
        items={(Object.keys(filters) as Filter[]).map((k) => ({ href: qs({ filter: k === "all" ? undefined : k }), label: filters[k], active: k === filter }))}
      />
      <Card>
        {rows.length === 0 ? (
          <EmptyState icon={<CreditCard />} title={filter === "all" ? "No payments yet" : `No ${filters[filter].toLowerCase()} payments`} description="Payments appear here when a customer pays a link or you record one on a project's Billing tab." />
        ) : (
          <>
            <Table minWidth="min-w-[760px]">
              <THead>
                <Th>Receipt</Th>
                <Th>Project</Th>
                <Th>Type</Th>
                <SortTh label="Amount" sortKey="amount" current={sort} dir={dir} align="right" href={(k, d) => qs({ sort: k === "date" ? undefined : k, dir: d === "desc" ? undefined : d })} />
                <Th>Status</Th>
                <SortTh label="Date" sortKey="date" current={sort} dir={dir} href={(k, d) => qs({ sort: k === "date" ? undefined : k, dir: d === "desc" ? undefined : d })} />
              </THead>
              <TBody>
                {rows.map((p) => {
                  const [label, tone] = statusLabel[p.status] ?? [p.status, "neutral"];
                  return (
                    <Tr key={p.id}>
                      <Td className="font-mono text-[0.8rem] text-fg-muted">{p.receipt_no ?? "—"}</Td>
                      <Td>
                        <Link href={`/admin/projects/${p.wedding_id}/billing`} className="font-medium hover:underline">
                          {p.groom_name && p.bride_name ? `${p.groom_name} & ${p.bride_name}` : p.full_name}
                        </Link>
                        <p className="text-xs text-fg-subtle">{p.code}</p>
                      </Td>
                      <Td className="text-fg-muted capitalize">
                        {p.purpose}
                        {p.method ? ` · ${p.method.replace("_", " ")}` : ""}
                      </Td>
                      <Td align="right">
                        {formatPaise(p.amount_paise)}
                        {p.refunded_paise ? <span className="block text-xs text-danger">−{formatPaise(p.refunded_paise)}</span> : null}
                      </Td>
                      <Td>
                        <Badge tone={tone} dot>
                          {label}
                        </Badge>
                      </Td>
                      <Td className="whitespace-nowrap text-fg-muted tabular-nums">{new Date(p.paid_at ?? p.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
            <Pagination page={page} pageSize={PAGE} total={total} href={(n) => qs({ page: n > 1 ? n : undefined })} />
          </>
        )}
      </Card>
    </AdminPage>
  );
}
