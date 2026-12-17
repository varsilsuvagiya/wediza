import { SignedLinkRefresher } from "@/components/signed-link-refresher";
import { isR2 } from "@/lib/storage-layout";
import type { Metadata } from "next";
import { SubmitButton } from "@/components/admin/submit-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { EntityHistory } from "@/components/admin/entity-history";
import { getActivity, getProject, projectFormOptions } from "@/features/projects/queries";
import { archiveProject, changeStatus, updateProject } from "@/features/projects/actions";
import { signedUrls } from "@/lib/storage";
import { daysUntil, formatDate } from "@/lib/format";
import { statusMeta } from "@/lib/workflow";
import { waDigits } from "@/lib/phone";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Card, LinkButton, PageTitle } from "@/components/admin/ui";
import { ProjectForm } from "../project-form";
import { StatusControl } from "./status-control";
import { EventsEditor } from "./events-editor";

export const metadata: Metadata = { title: "Project" };

type Content = {
  families?: { bride_parents?: string | null; groom_parents?: string | null };
  contact?: { person?: string | null; phone?: string | null; email?: string | null };
  venue?: { name?: string | null; address?: string | null; maps_url?: string | null; time?: string | null };
  design?: { styles?: string[]; colors?: string | null };
  music?: string | null;
  message?: string | null;
  requirements?: string | null;
};

const actionLabels: Record<string, string> = {
  "project.create": "Project created",
  "project.update": "Details updated",
  "project.status": "Status changed",
  "event.create": "Function added",
  "event.update": "Function edited",
  "event.delete": "Function removed",
};

export default async function ProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [project, activity, options] = await Promise.all([getProject(id), getActivity(id).catch(() => []), projectFormOptions({ customers: false })]);
  if (!project) notFound();

  const today = new Date().toISOString().slice(0, 10);
  const privateUploads = project.uploads.filter((u) => u.bucket === "customer-private");
  const urls = await signedUrls("customer-private", privateUploads.map((u) => u.path), 900);
  const content = project.content as Content;
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.customer?.full_name ?? project.code;
  const days = project.wedding_date ? daysUntil(project.wedding_date, today) : null;
  const archive = archiveProject.bind(null, id);

  // Merge status history and other activity into one timeline.
  const timeline = [
    ...project.history.map((h) => ({ id: `h-${h.id}`, at: h.created_at, text: h.from_status ? `${statusMeta[h.from_status].label} → ${statusMeta[h.to_status].label}` : `Started as ${statusMeta[h.to_status].label}`, note: h.note })),
    ...activity.filter((a) => a.action !== "project.status" && actionLabels[a.action]).map((a) => ({ id: `a-${a.id}`, at: a.created_at, text: actionLabels[a.action], note: null as string | null })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const phone = project.customer?.whatsapp ?? project.customer?.phone;

  return (
    <AdminPage>
      {isR2() && <SignedLinkRefresher endpoint={`/api/admin/links?wedding=${id}`} />}
      <PageTitle
        title={title}
        back={{ href: "/admin/projects", label: "Projects" }}
        actions={<><LinkButton variant="secondary" href={`/admin/projects/${id}/site`}>Website</LinkButton><LinkButton variant="secondary" href={`/admin/projects/${id}/kankotri`}>Kankotri</LinkButton><LinkButton variant="secondary" href={`/admin/projects/${id}/previews`}>Previews</LinkButton><LinkButton variant="secondary" href={`/admin/projects/${id}/billing`}>Billing</LinkButton><LinkButton href={`/admin/projects/${id}/design`}>Design</LinkButton></>}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            {project.code} · <StatusBadge status={project.status} />
            {project.wedding_date && (
              <span>
                · {formatDate(project.wedding_date)} {days !== null && days >= 0 ? `(in ${days} days)` : ""}
              </span>
            )}
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title="Status">
            <StatusControl current={project.status} action={changeStatus.bind(null, id)} />
          </Card>

          <Card title={`Functions (${project.events.length})`}>
            <EventsEditor weddingId={id} events={project.events} photos={privateUploads.map((u) => ({ id: u.id, url: urls.get(u.path) ?? null }))} />
          </Card>

          {hasContent(content) && (
            <Card title="From the details form">
              <dl className="grid gap-x-6 gap-y-3 p-5 text-sm sm:grid-cols-2">
                <Item label="Bride's parents" value={content.families?.bride_parents} />
                <Item label="Groom's parents" value={content.families?.groom_parents} />
                <Item label="Contact person" value={content.contact?.person} />
                <Item label="Contact phone" value={content.contact?.phone} />
                <Item label="Main venue" value={[content.venue?.name, content.venue?.address].filter(Boolean).join(", ")} />
                <Item label="Muhurat" value={content.venue?.time} />
                <Item label="Styles" value={content.design?.styles?.join(", ")} />
                <Item label="Colours" value={content.design?.colors} />
                <Item label="Song" value={content.music} />
                <Item label="Message for guests" value={content.message} wide />
                <Item label="Special requests" value={content.requirements} wide />
              </dl>
            </Card>
          )}

          <Card title={`Photos (${privateUploads.length})`}>
            {privateUploads.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-fg-subtle">No photos yet.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 p-5 sm:grid-cols-5">
                {privateUploads.map((u) => {
                  const url = urls.get(u.path);
                  return url ? (
                    <a key={u.id} href={url} target="_blank" rel="noopener noreferrer" className="group relative block aspect-square overflow-hidden rounded-lg bg-surface-3">
                      {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL */}
                      <img src={url} alt="" className="size-full object-cover" />
                      <span className="absolute bottom-1 left-1 rounded bg-fg/55 px-1.5 text-[0.65rem] text-white">{u.kind}</span>
                    </a>
                  ) : null;
                })}
              </div>
            )}
          </Card>

          <Card title="Project details">
            <ProjectForm action={updateProject.bind(null, id)} initial={project} customers={project.customer ? [{ id: project.customer_id, full_name: project.customer.full_name }] : []} packages={options.packages} submitLabel="Save details" lockCustomer />
          </Card>
        </div>

        <aside className="space-y-6">
          {project.customer && (
            <Card title="Customer">
              <div className="space-y-2 p-5 text-sm">
                <Link href={`/admin/customers/${project.customer.id}`} className="font-medium hover:underline">
                  {project.customer.full_name}
                </Link>
                {project.customer.phone && (
                  <a href={`tel:${project.customer.phone}`} className="flex items-center gap-2 text-fg-muted hover:text-fg">
                    <Phone className="size-4" aria-hidden /> {project.customer.phone}
                  </a>
                )}
                {phone && (
                  <a href={`https://wa.me/${waDigits(phone)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-fg-muted hover:text-fg">
                    <MessageCircle className="size-4" aria-hidden /> WhatsApp
                  </a>
                )}
                {content.contact?.email && (
                  <a href={`mailto:${content.contact.email}`} className="flex items-center gap-2 text-fg-muted hover:text-fg">
                    <Mail className="size-4" aria-hidden /> {content.contact.email}
                  </a>
                )}
                {project.forms.map((f) => (
                  <Link key={f.id} href={`/admin/inquiries/${f.id}`} className="block text-kumkum hover:underline">
                    View details form →
                  </Link>
                ))}
              </div>
            </Card>
          )}

          <Card title="Activity">
            <ol className="space-y-4 p-5">
              {timeline.map((t) => (
                <li key={t.id} className="relative pl-5 text-sm before:absolute before:top-1.5 before:left-0 before:size-2 before:rounded-full before:bg-fg/15">
                  <p>{t.text}</p>
                  {t.note && <p className="mt-0.5 text-fg-muted">“{t.note}”</p>}
                  <p className="text-xs text-fg-subtle">{new Date(t.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</p>
                </li>
              ))}
            </ol>
          </Card>

          <EntityHistory targets={[{ type: "weddings", ids: [id] }]} />

          <form action={archive} className="flex justify-end">
            <SubmitButton variant="danger">
              Archive project
            </SubmitButton>
          </form>
        </aside>
      </div>
    </AdminPage>
  );
}

function hasContent(c: Content) {
  return !!(c.families || c.contact || c.venue || c.design || c.music || c.message || c.requirements);
}

function Item({ label, value, wide }: { label: string; value?: string | null; wide?: boolean }) {
  if (!value) return null;
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-line">{value}</dd>
    </div>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
