import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { getProject } from "@/features/projects/queries";
import { formatDate } from "@/lib/format";
import { kankotriSizes } from "@/templates/kankotri/strings";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { KankotriStudio } from "./kankotri-studio";

export const metadata: Metadata = { title: "Kankotri" };

export default async function KankotriPage({ params }: PageProps<"/admin/projects/[id]/kankotri">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const project = await getProject(id);
  if (!project) notFound();

  const pdfs = await sql<{ id: string; meta: unknown; created_at: string }[]>`
    select id, meta, created_at from deliverables where wedding_id = ${id} and kind::text = 'pdf' order by created_at desc limit 30`;
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.code;
  const langName: Record<string, string> = { gu: "Gujarati", hi: "Hindi", en: "English" };
  const formatName: Record<string, string> = { single: "Single page", two: "Two page", booklet: "Booklet", full: "Full invitation" };

  return (
    <AdminPage className="max-w-[1300px]">
      <PageTitle title="Kankotri PDF" description={title} back={{ href: `/admin/projects/${id}`, label: "Project" }} />
      <KankotriStudio weddingId={id} defaultLocale={(project.primary_language as "gu" | "hi" | "en") ?? "gu"} />
      <Card title="Generated PDFs" className="mt-6">
        {!pdfs?.length ? (
          <p className="px-5 py-8 text-center text-sm text-black/45">No PDFs generated yet.</p>
        ) : (
          <ul className="divide-y divide-black/[0.05]">
            {pdfs.map((d) => {
              const m = (d.meta ?? {}) as { locale?: string; format?: string; size?: keyof typeof kankotriSizes; bytes?: number; overflowingPages?: number[] };
              return (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span>
                    {formatName[m.format ?? ""] ?? m.format} · {langName[m.locale ?? ""] ?? m.locale} · {m.size ? kankotriSizes[m.size]?.label : ""}
                    {m.overflowingPages?.length ? <span className="ml-2 text-amber-700">⚠ content cut off on page {m.overflowingPages.join(", ")}</span> : null}
                  </span>
                  <span className="flex items-center gap-4 text-xs text-black/50">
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
