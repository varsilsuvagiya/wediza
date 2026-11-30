import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { getProject } from "@/features/projects/queries";
import { getCustomization, resolveCustomization } from "@/features/templates/server";
import { themeLookup } from "@/templates/registry.server";
import { resolveConfig } from "@/templates/engine/resolve";
import { previewWeddingData } from "@/templates/data.server";
import { createServiceClient } from "@/lib/db/service";
import { WeddingSite } from "@/templates/engine/render";
import { siteLocales, type SiteLocale } from "@/templates/engine/types";

export const metadata: Metadata = { title: "Preview · Wediza", robots: { index: false, follow: false } };

export default function ProjectPreviewPage(props: PageProps<"/preview/project/[id]">) {
  return (
    <Suspense>
      <Preview {...props} />
    </Suspense>
  );
}

/** Admin-only preview of a project's design with its real data. */
async function Preview({ params, searchParams }: PageProps<"/preview/project/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const sp = await searchParams;
  const rev = z.coerce.number().int().positive().safeParse(sp.rev);
  const project = await getProject(id);
  if (!project) notFound();

  const db = await createClient();
  const [custom, lookup] = await Promise.all([getCustomization(db, id, rev.success ? rev.data : undefined), themeLookup()]);
  const config = custom ? resolveCustomization(custom, lookup) : resolveConfig("kesariya", {}, lookup);
  const requested = String(sp.lang);
  const locale = (siteLocales as readonly string[]).includes(requested) ? (requested as SiteLocale) : ((project.primary_language as SiteLocale) ?? "en");
  const storage = createServiceClient().storage.from("wedding-public");
  const data = await previewWeddingData(project, (path) => storage.getPublicUrl(path).data.publicUrl);

  return <WeddingSite config={config} data={data} locale={locale} mode="preview" />;
}
