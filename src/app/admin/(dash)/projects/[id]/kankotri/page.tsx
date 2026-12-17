import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { getProject } from "@/features/projects/queries";
import { formatDate } from "@/lib/format";
import { kankotriSizes } from "@/templates/kankotri/strings";
import { previewWeddingData } from "@/templates/data.server";
import { mainVenue, resolveTexts } from "@/templates/kankotri/traditional/resolve";
import { kankotriContentOf } from "@/templates/kankotri/traditional/content";
import { tr } from "@/templates/engine/style";
import { eventIconFor } from "@/templates/kankotri/traditional/icons";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { KankotriStudio } from "./kankotri-studio";
import { KankotriContentEditor, type KankotriDefaults } from "./kankotri-content-editor";

export const metadata: Metadata = { title: "Kankotri" };

export default async function KankotriPage({ params }: PageProps<"/admin/projects/[id]/kankotri">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [project, pdfs] = await Promise.all([
    getProject(id),
    sql<{ id: string; meta: unknown; created_at: string }[]>`
      select id, meta, created_at from deliverables where wedding_id = ${id} and kind::text = 'pdf' order by created_at desc limit 30`,
  ]);
  if (!project) notFound();
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.code;

  // Placeholders: what prints for each empty field, written from the project's own data.
  const data = await previewWeddingData(project);
  const bare = { ...data, kankotri: kankotriContentOf(null) };
  const defaults = Object.fromEntries(
    (["gu", "hi", "en"] as const).map((l) => {
      const x = resolveTexts({ ...bare, kankotri: { ...bare.kankotri, side: data.kankotri?.side ?? "bride" } }, l);
      return [
        l,
        {
          invocation: x.invocations[0] ?? "",
          coverTitle: x.coverTitle,
          coupleLine: x.coupleLine,
          invitationTitle: x.invitation.title,
          lead: x.invitation.lead,
          connector: x.invitation.connector,
          after: x.invitation.after,
          inviterTitle: x.inviter.title,
          inviterText: x.inviter.text,
          eventsTitle: x.events.title,
          venueTitle: x.events.venueTitle,
          venueText: x.events.venueText,
          tithis: Object.fromEntries(x.events.days.filter((d) => d.ymd).map((d) => [d.ymd!, d.tithi])),
          closingTitle: x.closing?.title ?? "",
          closingText: x.closing?.lines.join("\n") ?? "",
        },
      ];
    }),
  ) as KankotriDefaults;
  const eventDays = resolveTexts(bare, "en").events.days.map((d) => d.ymd).filter((d): d is string => !!d);
  const days = [...new Set([...(data.date ? [data.date] : []), ...eventDays])].sort();
  const events = data.events.map((e) => ({
    id: e.id,
    name: tr(e.name, "en") || tr(e.name, "gu"),
    when: e.startsAt ? e.startsAt.slice(0, 16).replace("T", " ") : "no date",
    autoIcon: eventIconFor(undefined, e.kind, Object.values(e.name ?? {}).filter((v): v is string => typeof v === "string")),
    place: { name: e.venue, address: e.address, mapsUrl: e.mapsUrl },
  }));
  const photos = [
    ...(data.heroImage ? [{ url: data.heroImage, label: "Main photo" }] : []),
    ...data.families.flatMap((f, i) => (f.photo ? [{ url: f.photo, label: tr(f.title, "en") || `Family ${i + 1}` }] : [])),
    ...data.gallery.map((g, i) => ({ url: g.url, label: g.alt || `Gallery ${i + 1}` })),
  ].filter((p, i, all) => all.findIndex((q) => q.url === p.url) === i);
  const langName: Record<string, string> = { gu: "Gujarati", hi: "Hindi", en: "English" };
  const formatName: Record<string, string> = { single: "Single page", two: "Two page", booklet: "Booklet", full: "Full invitation" };

  return (
    <AdminPage>
      <PageTitle title="Kankotri PDF" description={title} back={{ href: `/admin/projects/${id}`, label: "Project" }} />
      <KankotriStudio weddingId={id} defaultLocale={(project.primary_language as "gu" | "hi" | "en") ?? "gu"} />
      <div className="mt-6">
        <KankotriContentEditor weddingId={id} initial={data.kankotri ?? kankotriContentOf(null)} defaults={defaults} events={events} days={days} photos={photos} venue={mainVenue(data)} />
      </div>
      <Card title="Generated PDFs" className="mt-6">
        {!pdfs?.length ? (
          <p className="px-5 py-8 text-center text-sm text-fg-subtle">No PDFs generated yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {pdfs.map((d) => {
              const m = (d.meta ?? {}) as { locale?: string; format?: string; size?: keyof typeof kankotriSizes; bytes?: number; overflowingPages?: number[] };
              return (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span>
                    {formatName[m.format ?? ""] ?? m.format} · {langName[m.locale ?? ""] ?? m.locale} · {m.size ? kankotriSizes[m.size]?.label : ""}
                    {m.overflowingPages?.length ? <span className="ml-2 text-warning">⚠ content cut off on page {m.overflowingPages.join(", ")}</span> : null}
                  </span>
                  <span className="flex items-center gap-4 text-xs text-fg-subtle">
                    {m.bytes ? `${Math.round(m.bytes / 1024)} KB` : ""} · {formatDate(d.created_at)}
                    <a href={`/api/admin/deliverables/${d.id}/download`} className="text-sm font-medium text-kumkum hover:underline">
                      Download
                    </a>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
