import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { ProjectHeader } from "@/components/admin/project-header";
import { sql } from "@/lib/db/sql";
import { getProjectSummary } from "@/features/projects/queries";
import { getOccasion, occasionDesigns } from "@/features/occasions/queries";
import { getCustomization } from "@/features/templates/server";
import { latestTemplateVersions } from "@/templates/registry.server";
import { builtInThemes } from "@/templates/themes";
import { knownThemeKeys, themeKeys, type KnownThemeKey, type TemplateConfig } from "@/templates/engine/types";
import { formatDate } from "@/lib/format";
import { ExternalLink, History } from "lucide-react";
import { AdminPage, Badge, Card, Notice } from "@/components/admin/ui";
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
  const configs = Object.fromEntries(knownThemeKeys.map((k) => [k, versions[k]?.config ?? builtInThemes[k]])) as Record<KnownThemeKey, TemplateConfig>;
  if (current) configs[current.base] = current.baseConfig; // base stays pinned to the saved version

  // Base designs offered: those of the project's occasion, plus the one it is saved with.
  const assigned = await occasionDesigns(project.occasion);
  const offered = assigned && themeKeys.filter((k) => assigned.includes(k));
  const initialBase = current?.base ?? (offered?.length && !offered.includes("rajwada") ? offered[0] : "rajwada");
  const baseKeys: KnownThemeKey[] | undefined = offered ? (offered.some((k) => k === initialBase) ? offered : [initialBase, ...offered]) : undefined;

  return (
    <AdminPage wide>
      <ProjectHeader project={project} active="design" note={current ? `design revision ${current.revision}` : "no design saved yet"} />
      {offered?.length === 0 && (
        <div className="mb-4">
          <Notice tone="warning">No design is assigned to {(await getOccasion(project.occasion)).name.en} yet. Assign designs to it under Occasions.</Notice>
        </div>
      )}
      <DesignStudio weddingId={id} configs={configs} baseKeys={baseKeys} initialBase={initialBase} initialOverrides={current?.overrides ?? {}} savedRevision={current?.revision ?? null} primaryLanguage={project.primary_language} />
      {revisions && revisions.length > 0 && (
        <Card title={`Revisions (${revisions.length})`} icon={<History />} className="mt-6">
          <ul className="divide-y divide-line">
            {revisions.map((r, i) => (
              <li key={r.revision} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span className="w-24 shrink-0 font-medium tabular-nums">Revision {r.revision}</span>
                {i === 0 && <Badge tone="success">Current</Badge>}
                <span className="min-w-0 flex-1 truncate text-fg-muted">{r.note}</span>
                <span className="shrink-0 text-xs text-fg-subtle tabular-nums">{formatDate(r.created_at)}</span>
                <a
                  href={`/preview/project/${id}?rev=${r.revision}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded text-[0.82rem] text-primary hover:underline"
                  aria-label={`Open revision ${r.revision} in a new tab`}
                >
                  View <ExternalLink className="size-3.5" aria-hidden />
                </a>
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
