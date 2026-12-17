import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { getProjectSummary } from "@/features/projects/queries";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { SendPreview, RevisionActions, FeedbackToggle } from "./preview-controls";

export const metadata: Metadata = { title: "Previews" };

const statusStyle: Record<string, [string, string]> = {
  sent: ["Waiting for customer", "bg-warning-soft text-warning"],
  changes_requested: ["Changes requested", "bg-danger-soft text-danger"],
  approved: ["Approved", "bg-success-soft text-success"],
  superseded: ["Superseded", "bg-surface-3 text-fg-subtle"],
  draft: ["Draft", "bg-surface-3 text-fg-subtle"],
};

const dt = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function PreviewsPage({ params }: PageProps<"/admin/projects/[id]/previews">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  // getProject runs in parallel with the queries that only need the id.
  const [project, [revisions, [pkg], [{ designs }], [{ pdfs }]]] = await Promise.all([
    getProjectSummary(id),
    Promise.all([
      sql`
        select dr.id, dr.number, dr.status::text as status, dr.sent_at, dr.expires_at, dr.revoked_at, dr.first_viewed_at, dr.last_viewed_at, dr.approved_at,
          dr.approved_by_name, dr.approved_ip::text as approved_ip, dr.message, dr.changes_requested_at,
          (select json_build_object('revision', cc.revision) from customization_configs cc where cc.id = dr.customization_config_id) as customization,
          coalesce((select json_agg(json_build_object('id', f.id, 'message', f.message, 'section_key', f.section_key, 'author_name', f.author_name, 'created_at', f.created_at, 'resolved_at', f.resolved_at))
            from customer_feedback f where f.design_revision_id = dr.id), '[]'::json) as feedback
        from design_revisions dr where dr.wedding_id = ${id} order by dr.number desc`,
      sql<{ package: unknown }[]>`
        select (select json_build_object('name', pk.name, 'revisions_included', pk.revisions_included) from packages pk where pk.id = w.package_id) as package
        from weddings w where w.id = ${id}`,
      sql<{ designs: number }[]>`select count(*)::int as designs from customization_configs where wedding_id = ${id}`,
      sql<{ pdfs: number }[]>`select count(*)::int as pdfs from deliverables where wedding_id = ${id} and kind = 'pdf'`,
    ]),
  ]);
  if (!project) notFound();

  const rows = (revisions ?? []) as unknown as {
    id: string; number: number; status: string; sent_at: string | null; expires_at: string | null; revoked_at: string | null; first_viewed_at: string | null; last_viewed_at: string | null;
    approved_at: string | null; approved_by_name: string | null; approved_ip: string | null; message: string | null; changes_requested_at: string | null;
    customization: { revision: number } | null;
    feedback: { id: string; message: string; section_key: string | null; author_name: string | null; created_at: string; resolved_at: string | null }[];
  }[];
  const pack = pkg?.package as unknown as { name: string; revisions_included: number } | null;
  const rounds = rows.filter((r) => r.changes_requested_at).length;
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.code;
  const customerPhone = project.customer?.whatsapp ?? project.customer?.phone ?? null;

  return (
    <AdminPage>
      <PageTitle
        title="Customer previews"
        description={`${title} · ${rounds} change round${rounds === 1 ? "" : "s"}${pack ? ` of ${pack.revisions_included} included (${pack.name})` : ""}`}
        back={{ href: `/admin/projects/${id}`, label: "Project" }}
      />
      {pack && rounds > pack.revisions_included && (
        <p className="mb-4 rounded-lg bg-warning-soft px-4 py-2 text-sm text-warning">This project has used more change rounds than its package includes. Consider quoting the extra-revisions add-on.</p>
      )}
      <Card title="Send a new preview">
        <SendPreview weddingId={id} hasDesign={(designs ?? 0) > 0} hasPdf={(pdfs ?? 0) > 0} customerPhone={customerPhone} />
      </Card>

      <div className="mt-6 space-y-4">
        {rows.length === 0 && <p className="text-center text-sm text-fg-subtle">No previews sent yet.</p>}
        {rows.map((r) => {
          const [label, cls] = r.revoked_at ? ["Link revoked", "bg-surface-3 text-fg-subtle"] : (statusStyle[r.status] ?? [r.status, ""]);
          return (
            <Card key={r.id}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-3.5">
                <div>
                  <p className="font-medium">
                    Preview {r.number} <span className="text-sm font-normal text-fg-subtle">· design revision {r.customization?.revision ?? "?"}</span>
                  </p>
                  <p className="text-xs text-fg-subtle">
                    {r.sent_at ? `Sent ${dt(r.sent_at)}` : ""}
                    {r.first_viewed_at ? ` · first viewed ${dt(r.first_viewed_at)}` : " · not viewed yet"}
                    {r.last_viewed_at && r.last_viewed_at !== r.first_viewed_at ? ` · last viewed ${dt(r.last_viewed_at)}` : ""}
                    {r.expires_at && r.status !== "approved" ? ` · expires ${formatDate(r.expires_at)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>
                  {!r.revoked_at && r.status !== "approved" && <RevisionActions weddingId={id} revisionId={r.id} />}
                </div>
              </div>
              {r.status === "approved" && r.approved_at && (
                <p className="border-b border-line bg-success-soft/60 px-5 py-2.5 text-sm text-success">
                  Approved by <strong>{r.approved_by_name}</strong> on {dt(r.approved_at)}
                  {r.approved_ip ? <span className="text-success/60"> · IP {r.approved_ip}</span> : null}
                </p>
              )}
              {r.message && <p className="border-b border-line px-5 py-2.5 text-sm whitespace-pre-line text-fg-muted">Your note: {r.message}</p>}
              {r.feedback.length > 0 ? (
                <ul className="divide-y divide-line">
                  {r.feedback
                    .sort((a, b) => a.created_at.localeCompare(b.created_at))
                    .map((f) => (
                      <li key={f.id} className={`flex items-start gap-3 px-5 py-3 text-sm ${f.resolved_at ? "opacity-55" : ""}`}>
                        <FeedbackToggle weddingId={id} feedbackId={f.id} resolved={!!f.resolved_at} />
                        <div className="min-w-0 flex-1">
                          <p className="whitespace-pre-line">{f.message}</p>
                          <p className="mt-0.5 text-xs text-fg-subtle">
                            {[f.author_name, f.section_key && `section: ${f.section_key}`, dt(f.created_at)].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="px-5 py-3 text-sm text-fg-subtle">No feedback on this preview.</p>
              )}
            </Card>
          );
        })}
      </div>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
