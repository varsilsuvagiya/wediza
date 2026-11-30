import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import type { WeddingStatus } from "@/lib/workflow";
import { DeliveryRow } from "./delivery-row";

export const metadata: Metadata = { title: "Deliveries" };

/** What each active project owes the customer, and what has been delivered. */
export default async function DeliveriesPage() {
  await requireAdmin();
  const db = await createClient();
  const { data } = await db
    .from("weddings")
    .select("id, code, status, groom_name, bride_name, wedding_date, published_at, slug, package:packages(name, deliverables), deliverables(id, kind, status, url, meta, delivered_at, created_at), revisions:design_revisions(status, approved_at, approved_by_name)")
    .is("deleted_at", null)
    .not("status", "in", "(cancelled)")
    .order("wedding_date", { ascending: true, nullsFirst: false })
    .limit(200);

  const rows = (data ?? []) as unknown as {
    id: string; code: string; status: WeddingStatus; groom_name: string | null; bride_name: string | null; wedding_date: string | null; published_at: string | null; slug: string | null;
    package: { name: string; deliverables: string[] } | null;
    deliverables: { id: string; kind: string; status: string; url: string | null; meta: Record<string, unknown>; delivered_at: string | null; created_at: string }[];
    revisions: { status: string; approved_at: string | null; approved_by_name: string | null }[];
  }[];

  return (
    <AdminPage className="max-w-[1100px]">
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
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3">
                  <div>
                    <Link href={`/admin/projects/${w.id}`} className="font-medium hover:underline">{w.groom_name && w.bride_name ? `${w.groom_name} & ${w.bride_name}` : w.code}</Link>
                    <p className="text-xs text-black/50">
                      {w.code}{w.wedding_date ? ` · ${formatDate(w.wedding_date)}` : ""}{w.package ? ` · ${w.package.name}` : ""}
                      {approval?.approved_at ? ` · approved by ${approval.approved_by_name} ${formatDate(approval.approved_at)}` : " · not approved yet"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-black/50 tabular-nums">{done}/{kinds.length} delivered</span>
                    <StatusBadge status={w.status} />
                  </div>
                </div>
                <ul className="divide-y divide-black/[0.05]">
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
