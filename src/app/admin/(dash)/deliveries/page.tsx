import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import type { WeddingStatus } from "@/lib/workflow";
import { DeliveryRow } from "./delivery-row";

export const metadata: Metadata = { title: "Deliveries" };

/** What each active project owes the customer, and what has been delivered. */
export default async function DeliveriesPage() {
  await requireAdmin();
  const data = await sql`
    select w.id, w.code, w.status::text as status, w.groom_name, w.bride_name, w.wedding_date, w.published_at, w.slug,
      (select json_build_object('name', pk.name, 'deliverables', pk.deliverables::text[]) from packages pk where pk.id = w.package_id) as package,
      coalesce((select json_agg(json_build_object('id', d.id, 'kind', d.kind, 'status', d.status, 'url', d.url, 'meta', d.meta, 'delivered_at', d.delivered_at, 'created_at', d.created_at))
        from deliverables d where d.wedding_id = w.id), '[]'::json) as deliverables,
      coalesce((select json_agg(json_build_object('status', r.status, 'approved_at', r.approved_at, 'approved_by_name', r.approved_by_name))
        from design_revisions r where r.wedding_id = w.id), '[]'::json) as revisions
    from weddings w
    where w.deleted_at is null and w.status <> 'cancelled'
    order by w.wedding_date asc nulls last
    limit 200`;

  const rows = data as unknown as {
    id: string; code: string; status: WeddingStatus; groom_name: string | null; bride_name: string | null; wedding_date: string | null; published_at: string | null; slug: string | null;
    package: { name: string; deliverables: string[] } | null;
    deliverables: { id: string; kind: string; status: string; url: string | null; meta: Record<string, unknown>; delivered_at: string | null; created_at: string }[];
    revisions: { status: string; approved_at: string | null; approved_by_name: string | null }[];
  }[];

  return (
    <AdminPage>
      <PageTitle title="Deliveries" description="Deliverables per project from its package. Mark items delivered once sent to the family." />
      {rows.length === 0 ? (
        <Card><EmptyState title="No projects yet" /></Card>
      ) : (
        <div className="space-y-4">
          {rows.map((w) => {
            const owed = w.package?.deliverables ?? ["website"];
            const approval = w.revisions.find((r) => r.status === "approved");
            const latestOf = (kind: string) => [...w.deliverables].filter((d) => d.kind === kind).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
            const kinds = [...new Set([...owed, ...w.deliverables.map((d) => d.kind)])];
            const done = kinds.filter((k) => latestOf(k)?.status === "delivered").length;
            return (
              <Card key={w.id}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
                  <div>
                    <Link href={`/admin/projects/${w.id}`} className="font-medium hover:underline">{w.groom_name && w.bride_name ? `${w.groom_name} & ${w.bride_name}` : w.code}</Link>
                    <p className="text-xs text-fg-subtle">
                      {w.code}{w.wedding_date ? ` · ${formatDate(w.wedding_date)}` : ""}{w.package ? ` · ${w.package.name}` : ""}
                      {approval?.approved_at ? ` · approved by ${approval.approved_by_name} ${formatDate(approval.approved_at)}` : " · not approved yet"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-fg-subtle tabular-nums">{done}/{kinds.length} delivered</span>
                    <StatusBadge status={w.status} />
                  </div>
                </div>
                <ul className="divide-y divide-line">
                  {kinds.map((k) => (
                    <DeliveryRow key={k} weddingId={w.id} kind={k} owed={owed.includes(k)} item={latestOf(k) ?? null} />
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
