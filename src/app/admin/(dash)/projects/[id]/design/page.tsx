import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { getProjectSummary } from "@/features/projects/queries";
import { getCustomization } from "@/features/templates/server";
import { latestTemplateVersions } from "@/templates/registry.server";
import { builtInThemes } from "@/templates/themes";
import { themeKeys, type TemplateConfig, type ThemeKey } from "@/templates/engine/types";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { DesignStudio } from "./design-studio";

export const metadata: Metadata = { title: "Design" };

export default async function DesignPage({ params }: PageProps<"/admin/projects/[id]/design">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  // getProject runs in parallel with the queries that only need the id.
  const [project, [current, versions, revisions]] = await Promise.all([
    getProjectSummary(id),
    Promise.all([
      getCustomization(id),
      latestTemplateVersions(),
      sql<{ revision: number; note: string | null; created_at: string }[]>`select revision, note, created_at from customization_configs where wedding_id = ${id} order by revision desc limit 30`,
    ]),
  ]);
  if (!project) notFound();

  // Latest config of every template, for "take X from template Y" in the editor.
  const configs = Object.fromEntries(themeKeys.map((k) => [k, versions[k]?.config ?? builtInThemes[k]])) as Record<ThemeKey, TemplateConfig>;
  if (current) configs[current.base] = current.baseConfig; // base stays pinned to the saved version
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.code;

  return (
    <AdminPage>
      <PageTitle title="Design" description={`${title} · ${current ? `revision ${current.revision}` : "no design saved yet"}`} back={{ href: `/admin/projects/${id}`, label: "Project" }} />
      <DesignStudio weddingId={id} configs={configs} initialBase={current?.base ?? "kesariya"} initialOverrides={current?.overrides ?? {}} hasSaved={!!current} primaryLanguage={project.primary_language} />
      {revisions && revisions.length > 0 && (
        <Card title="Revisions" className="mt-6">
          <ul className="divide-y divide-line">
            {revisions.map((r) => (
              <li key={r.revision} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                <span>
                  Revision {r.revision}
                  {r.note && <span className="text-fg-muted"> · {r.note}</span>}
                </span>
                <span className="flex items-center gap-3 text-xs text-fg-subtle">
                  {formatDate(r.created_at)}
                  <a href={`/preview/project/${id}?rev=${r.revision}`} target="_blank" rel="noopener noreferrer" className="text-kumkum hover:underline">
                    View
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
