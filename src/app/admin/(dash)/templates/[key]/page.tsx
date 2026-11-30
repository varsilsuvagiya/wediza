import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { templateConfigSchema, themeKeys, type ThemeKey } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { TemplateEditor } from "./template-editor";

export const metadata: Metadata = { title: "Template" };

export default async function TemplatePage({ params }: PageProps<"/admin/templates/[key]">) {
  await requireAdmin();
  const { key } = await params;
  if (!(themeKeys as readonly string[]).includes(key)) notFound();
  const k = key as ThemeKey;

  const db = await createClient();
  const { data: tpl } = await db.from("templates").select("id, status, template_versions(id, version, changelog, created_at, config)").eq("key", k).maybeSingle();
  const versions = ((tpl?.template_versions ?? []) as { id: string; version: number; changelog: string | null; created_at: string; config: unknown }[]).sort((a, b) => b.version - a.version);
  const latest = versions.map((v) => templateConfigSchema.safeParse(v.config)).find((r) => r.success);
  const config = latest?.success ? latest.data : builtInThemes[k];

  return (
    <AdminPage className="max-w-[1400px]">
      <PageTitle title={themeMeta[k].name} description={`${themeMeta[k].style} · ${versions.length ? `version ${versions[0].version}` : "built-in (not yet versioned)"}`} back={{ href: "/admin/templates", label: "Templates" }} />
      <TemplateEditor themeKey={k} initial={config} status={(tpl?.status as string) ?? null} />
      {versions.length > 0 && (
        <Card title="Version history" className="mt-6">
          <ul className="divide-y divide-black/[0.05]">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                <span>
                  v{v.version} {v.changelog && <span className="text-black/55">· {v.changelog}</span>}
                </span>
                <span className="text-xs text-black/45">{formatDate(v.created_at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </AdminPage>
  );
}
