import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { getProject } from "@/features/projects/queries";
import { razorpayConfigured } from "@/lib/razorpay";
import { formatPaise } from "@/lib/format";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { QuoteEditor } from "./quote-editor";
import { PaymentsPanel } from "./payments-panel";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ params }: PageProps<"/admin/projects/[id]/billing">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const project = await getProject(id);
  if (!project) notFound();

  const db = await createClient();
  const [{ data: order }, { data: packages }, { data: addons }] = await Promise.all([
    db.from("orders").select("id, package_id, subtotal_paise, discount_paise, total_paise, advance_paise, status, quote_note, quote_sent_at, order_items(addon_id, description, quantity, unit_price_paise)").eq("wedding_id", id).maybeSingle(),
    db.from("packages").select("id, name, price_paise, advance_percent").is("deleted_at", null).eq("active", true).order("sort_order"),
    db.from("addons").select("id, name, price_paise").eq("active", true).order("sort_order"),
  ]);
  const { data: payments } = order
    ? await db.from("payments").select("id, purpose, amount_paise, refunded_paise, status, method, receipt_no, paid_at, short_url, link_expires_at, note, created_at").eq("order_id", order.id).order("created_at", { ascending: false })
    : { data: [] };

  const paid = (payments ?? []).filter((p) => ["captured", "partially_refunded", "refunded"].includes(p.status)).reduce((s, p) => s + p.amount_paise - p.refunded_paise, 0);
  const total = order?.total_paise ?? 0;
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.code;
  const statusLabel: Record<string, string> = { quoted: "Quote drafted", advance_due: "Advance due", advance_paid: "Advance paid", balance_due: "Balance due", paid: "Paid in full", refunded: "Refunded", cancelled: "Cancelled" };

  return (
    <AdminPage className="max-w-[1100px]">
      <PageTitle title="Billing" description={title} back={{ href: `/admin/projects/${id}`, label: "Project" }} />
      {order && (
        <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.06] sm:grid-cols-5">
          {[
            ["Total", formatPaise(total)],
            ["Advance", formatPaise(order.advance_paise)],
            ["Received", formatPaise(paid)],
            ["Balance", formatPaise(Math.max(0, total - paid))],
            ["Status", statusLabel[order.status] ?? order.status],
          ].map(([k, v]) => (
            <div key={k} className="bg-white p-4">
              <dt className="text-xs text-black/50">{k}</dt>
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
    </AdminPage>
  );
}
