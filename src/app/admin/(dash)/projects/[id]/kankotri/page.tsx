import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { ProjectHeader } from "@/components/admin/project-header";
import { sql } from "@/lib/db/sql";
import { getProject } from "@/features/projects/queries";
import { getOccasion } from "@/features/occasions/queries";
import { formatDate } from "@/lib/format";
import { kankotriSizes } from "@/templates/kankotri/strings";
import { previewWeddingData } from "@/templates/data.server";
import { mainVenue, resolveTexts } from "@/templates/kankotri/traditional/resolve";
import { kankotriContentOf } from "@/templates/kankotri/traditional/content";
import { tr } from "@/templates/engine/style";
import { eventIconFor } from "@/templates/kankotri/traditional/icons";
import { FileText } from "lucide-react";
import { AdminPage, Badge, Card, EmptyState, Table, TBody, Td, Th, THead, Tr } from "@/components/admin/ui";
import { KankotriWorkspace } from "./kankotri-workspace";
import type { KankotriDefaults } from "./kankotri-content-editor";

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

  const occasion = await getOccasion(project.occasion);
  if (!occasion.kankotri)
    return (
      <AdminPage>
        <ProjectHeader project={project} active="kankotri" />
        <Card>
          <EmptyState icon={<FileText />} title="No Kankotri for this occasion" description={`The printed Kankotri is switched off for ${occasion.name.en}.`} />
        </Card>
      </AdminPage>
    );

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
  const formatName: Record<string, string> = { traditional: "Traditional kankotri", single: "Single page", two: "Two page", booklet: "Booklet", full: "Full invitation" };

  return (
    <AdminPage wide>
      <ProjectHeader project={project} active="kankotri" />
      <KankotriWorkspace
        weddingId={id}
        defaultLocale={(project.primary_language as "gu" | "hi" | "en") ?? "gu"}
        initial={data.kankotri ?? kankotriContentOf(null)}
        defaults={defaults}
        events={events}
        days={days}
        photos={photos}
        venue={mainVenue(data)}
      />
      <Card title={`Generated PDFs${pdfs?.length ? ` (${pdfs.length})` : ""}`} icon={<FileText />} className="mt-6">
        {!pdfs?.length ? (
          <EmptyState compact icon={<FileText />} title="No PDFs generated yet" description="Choose a size in the panel above and press Generate PDF." />
        ) : (
          <Table minWidth="min-w-[640px]">
            <THead>
              <Th>Format</Th>
              <Th>Language</Th>
              <Th>Size</Th>
              <Th align="right">File</Th>
              <Th>Created</Th>
              <Th align="right">
                <span className="sr-only">Download</span>
              </Th>
            </THead>
            <TBody>
              {pdfs.map((d) => {
                const m = (d.meta ?? {}) as { locale?: string; format?: string; size?: keyof typeof kankotriSizes; bytes?: number; overflowingPages?: number[] };
                return (
                  <Tr key={d.id}>
                    <Td className="font-medium">
                      {formatName[m.format ?? ""] ?? m.format}
                      {m.overflowingPages?.length ? (
                        <Badge tone="warning" className="ml-2">
                          Cut off on page {m.overflowingPages.join(", ")}
                        </Badge>
                      ) : null}
                    </Td>
                    <Td className="text-fg-muted">{langName[m.locale ?? ""] ?? m.locale}</Td>
                    <Td className="text-fg-muted">{m.size ? kankotriSizes[m.size]?.label : "—"}</Td>
                    <Td align="right" className="text-fg-muted">
                      {m.bytes ? `${Math.round(m.bytes / 1024)} KB` : "—"}
                    </Td>
                    <Td className="whitespace-nowrap text-fg-muted tabular-nums">{formatDate(d.created_at)}</Td>
                    <Td align="right">
                      <a href={`/api/admin/deliverables/${d.id}/download`} className="text-sm font-medium text-primary hover:underline">
                        Download
                      </a>
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
