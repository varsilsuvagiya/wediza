import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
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

  const [tpl] = await sql<{ id: string; status: string; template_versions: unknown[] }[]>`
    select t.id, t.status::text as status,
      coalesce((select json_agg(json_build_object('id', tv.id, 'version', tv.version, 'changelog', tv.changelog, 'created_at', tv.created_at, 'config', tv.config))
        from template_versions tv where tv.template_id = t.id), '[]'::json) as template_versions
    from templates t where t.key = ${k}`;
  const versions = ((tpl?.template_versions ?? []) as { id: string; version: number; changelog: string | null; created_at: string; config: unknown }[]).sort((a, b) => b.version - a.version);
  const latest = versions.map((v) => templateConfigSchema.safeParse(v.config)).find((r) => r.success);
  const config = latest?.success ? latest.data : builtInThemes[k];

  return (
    <AdminPage wide>
      <PageTitle title={themeMeta[k].name} description={`${themeMeta[k].style} · ${versions.length ? `version ${versions[0].version}` : "built-in (not yet versioned)"}`} back={{ href: "/admin/templates", label: "Templates" }} />
      <TemplateEditor themeKey={k} initial={config} status={(tpl?.status as string) ?? null} />
      {versions.length > 0 && (
        <Card title="Version history" className="mt-6">
          <ul className="divide-y divide-line">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                <span>
                  v{v.version} {v.changelog && <span className="text-fg-muted">· {v.changelog}</span>}
                </span>
                <span className="text-xs text-fg-subtle">{formatDate(v.created_at)}</span>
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
