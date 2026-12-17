import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { ProjectHeader } from "@/components/admin/project-header";
import { sql } from "@/lib/db/sql";
import { getProjectSummary } from "@/features/projects/queries";
import { razorpayConfigured } from "@/lib/razorpay";
import { formatPaise } from "@/lib/format";
import { AdminPage, Card } from "@/components/admin/ui";
import { QuoteEditor } from "./quote-editor";
import { PaymentsPanel } from "./payments-panel";
import { EntityHistory } from "@/components/admin/entity-history";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ params }: PageProps<"/admin/projects/[id]/billing">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  type OrderItem = { addon_id: string | null; description: string; quantity: number; unit_price_paise: number };
  type Order = { id: string; package_id: string | null; subtotal_paise: number; discount_paise: number; total_paise: number; advance_paise: number; status: string; quote_note: string | null; quote_sent_at: string | null; order_items: OrderItem[] };
  type Payment = { id: string; purpose: string; amount_paise: number; refunded_paise: number; status: string; method: string | null; receipt_no: string | null; paid_at: string | null; short_url: string | null; link_expires_at: string | null; note: string | null; created_at: string };
  // getProject runs in parallel with the queries that only need the id.
  const [project, [[order], packages, addons]] = await Promise.all([
    getProjectSummary(id),
    Promise.all([
      sql<Order[]>`
        select o.id, o.package_id, o.subtotal_paise, o.discount_paise, o.total_paise, o.advance_paise, o.status::text as status, o.quote_note, o.quote_sent_at,
          coalesce((select json_agg(json_build_object('addon_id', i.addon_id, 'description', i.description, 'quantity', i.quantity, 'unit_price_paise', i.unit_price_paise))
            from order_items i where i.order_id = o.id), '[]'::json) as order_items
        from orders o where o.wedding_id = ${id}`,
      sql<{ id: string; name: string; price_paise: number; advance_percent: number }[]>`
        select id, name, price_paise, advance_percent from packages where deleted_at is null and active order by sort_order`,
      sql<{ id: string; name: string; price_paise: number }[]>`select id, name, price_paise from addons where active order by sort_order`,
    ]),
  ]);
  if (!project) notFound();
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.code;
  const payments: Payment[] = order
    ? await sql<Payment[]>`
        select id, purpose::text as purpose, amount_paise, refunded_paise, status::text as status, method, receipt_no, paid_at, short_url, link_expires_at, note, created_at
        from payments where order_id = ${order.id} order by created_at desc`
    : [];

  const paid = (payments ?? []).filter((p) => ["captured", "partially_refunded", "refunded"].includes(p.status)).reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const total = order?.total_paise ?? 0;
  const statusLabel: Record<string, string> = { quoted: "Quote drafted", advance_due: "Advance due", advance_paid: "Advance paid", balance_due: "Balance due", paid: "Paid in full", refunded: "Refunded", cancelled: "Cancelled" };

  return (
    <AdminPage>
      <ProjectHeader project={project} active="billing" />
      {order && (
        <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-surface-3 sm:grid-cols-5">
          {[
            ["Total", formatPaise(total)],
            ["Advance", formatPaise(order.advance_paise)],
            ["Received", formatPaise(paid)],
            ["Balance", formatPaise(Math.max(0, total - paid))],
            ["Status", statusLabel[order.status] ?? order.status],
          ].map(([k, v]) => (
            <div key={k} className="bg-surface p-4">
              <dt className="text-xs text-fg-subtle">{k}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card title="Quote">
          <QuoteEditor
            weddingId={id}
            packages={packages ?? []}
            addons={addons ?? []}
            initial={
              order
                ? { package_id: order.package_id, items: order.order_items as { addon_id: string | null; description: string; quantity: number; unit_price_paise: number }[], discount_paise: order.discount_paise, advance_paise: order.advance_paise, quote_note: order.quote_note ?? "" }
                : null
            }
            defaultPackageId={project.package_id}
            quoteSentAt={order?.quote_sent_at ?? null}
            customerPhone={project.customer?.whatsapp ?? project.customer?.phone ?? null}
            coupleName={title}
          />
        </Card>
        <Card title="Payments">
          <PaymentsPanel
            weddingId={id}
            hasOrder={!!order}
            razorpay={razorpayConfigured()}
            suggested={{ advance: Math.max(0, (order?.advance_paise ?? 0) - paid), balance: Math.max(0, total - paid) }}
            payments={payments ?? []}
            customerPhone={project.customer?.whatsapp ?? project.customer?.phone ?? null}
          />
        </Card>
      </div>
      <div className="mt-6">
        <EntityHistory
          title="Billing history"
          targets={[
            { type: "payments", ids: (payments ?? []).map((p) => p.id) },
            { type: "orders", ids: order ? [order.id] : [] },
            { type: "weddings", ids: [id] },
          ]}
        />
      </div>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
