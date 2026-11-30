import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { getProject } from "@/features/projects/queries";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { SendPreview, RevisionActions, FeedbackToggle } from "./preview-controls";

export const metadata: Metadata = { title: "Previews" };

const statusStyle: Record<string, [string, string]> = {
  sent: ["Waiting for customer", "bg-amber-50 text-amber-800"],
  changes_requested: ["Changes requested", "bg-red-50 text-red-700"],
  approved: ["Approved", "bg-emerald-50 text-emerald-800"],
  superseded: ["Superseded", "bg-black/[0.05] text-black/50"],
  draft: ["Draft", "bg-black/[0.05] text-black/50"],
};

const dt = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function PreviewsPage({ params }: PageProps<"/admin/projects/[id]/previews">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const project = await getProject(id);
  if (!project) notFound();

  const db = await createClient();
  const [{ data: revisions }, { data: pkg }, { count: designs }, { count: pdfs }] = await Promise.all([
    db
      .from("design_revisions")
      .select("id, number, status, sent_at, expires_at, revoked_at, first_viewed_at, last_viewed_at, approved_at, approved_by_name, approved_ip, message, changes_requested_at, customization:customization_configs(revision), feedback:customer_feedback(id, message, section_key, author_name, created_at, resolved_at)")
      .eq("wedding_id", id)
      .order("number", { ascending: false }),
    db.from("weddings").select("package:packages(name, revisions_included)").eq("id", id).single(),
    db.from("customization_configs").select("id", { count: "exact", head: true }).eq("wedding_id", id),
    db.from("deliverables").select("id", { count: "exact", head: true }).eq("wedding_id", id).eq("kind", "pdf"),
  ]);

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
    <AdminPage className="max-w-[1100px]">
      <PageTitle
        title="Customer previews"
        description={`${title} · ${rounds} change round${rounds === 1 ? "" : "s"}${pack ? ` of ${pack.revisions_included} included (${pack.name})` : ""}`}
        back={{ href: `/admin/projects/${id}`, label: "Project" }}
      />
      {pack && rounds > pack.revisions_included && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">This project has used more change rounds than its package includes. Consider quoting the extra-revisions add-on.</p>
      )}
      <Card title="Send a new preview">
        <SendPreview weddingId={id} hasDesign={(designs ?? 0) > 0} hasPdf={(pdfs ?? 0) > 0} customerPhone={customerPhone} />
      </Card>

      <div className="mt-6 space-y-4">
        {rows.length === 0 && <p className="text-center text-sm text-black/45">No previews sent yet.</p>}
        {rows.map((r) => {
          const [label, cls] = r.revoked_at ? ["Link revoked", "bg-black/[0.05] text-black/50"] : (statusStyle[r.status] ?? [r.status, ""]);
          return (
            <Card key={r.id}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/[0.06] px-5 py-3.5">
                <div>
                  <p className="font-medium">
                    Preview {r.number} <span className="text-sm font-normal text-black/45">· design revision {r.customization?.revision ?? "?"}</span>
                  </p>
                  <p className="text-xs text-black/50">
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
                <p className="border-b border-black/[0.06] bg-emerald-50/60 px-5 py-2.5 text-sm text-emerald-900">
                  Approved by <strong>{r.approved_by_name}</strong> on {dt(r.approved_at)}
                  {r.approved_ip ? <span className="text-emerald-900/60"> · IP {r.approved_ip}</span> : null}
                </p>
              )}
              {r.message && <p className="border-b border-black/[0.06] px-5 py-2.5 text-sm whitespace-pre-line text-black/70">Your note: {r.message}</p>}
              {r.feedback.length > 0 ? (
                <ul className="divide-y divide-black/[0.05]">
                  {r.feedback
                    .sort((a, b) => a.created_at.localeCompare(b.created_at))
                    .map((f) => (
                      <li key={f.id} className={`flex items-start gap-3 px-5 py-3 text-sm ${f.resolved_at ? "opacity-55" : ""}`}>
                        <FeedbackToggle weddingId={id} feedbackId={f.id} resolved={!!f.resolved_at} />
                        <div className="min-w-0 flex-1">
                          <p className="whitespace-pre-line">{f.message}</p>
                          <p className="mt-0.5 text-xs text-black/45">
                            {[f.author_name, f.section_key && `section: ${f.section_key}`, dt(f.created_at)].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="px-5 py-3 text-sm text-black/40">No feedback on this preview.</p>
              )}
            </Card>
          );
        })}
      </div>
    </AdminPage>
  );
}
