import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { themeKeys } from "@/templates/engine/types";
import { themeMeta } from "@/templates/themes";
import { InvitationMock } from "@/components/marketing/invitation-mock";
import { AdminPage, Badge, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Templates" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

export default async function TemplatesPage() {
  await requireAdmin();
  const data = await sql<{ key: string; status: string; versions: number }[]>`
    select t.key, t.status::text as status, (select count(*)::int from template_versions tv where tv.template_id = t.id) as versions
    from templates t where t.deleted_at is null`;
  const info = new Map(data.map((t) => [t.key, { status: t.status, versions: t.versions }]));

  return (
    <AdminPage>
      <PageTitle title="Templates" description="House designs. Edits create a new version; projects keep the version they were designed with." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {themeKeys.map((key) => {
          const i = info.get(key);
          return (
            <Link key={key} href={`/admin/templates/${key}`} className="group overflow-hidden rounded-xl border border-line bg-surface transition-colors [contain-intrinsic-size:auto_330px] [content-visibility:auto] hover:border-line-strong">
              <div className="grid place-items-center bg-surface-2 px-10 pt-8">
                <div className="w-40 overflow-hidden rounded-t-xl shadow-md transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none">
                  <InvitationMock design={key} className="aspect-[9/12]" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-medium">{themeMeta[key].name}</p>
                  <p className="text-xs text-fg-subtle">
                    {themeMeta[key].style} · {i?.versions ? `v${i.versions}` : "built-in"}
                  </p>
                </div>
                <Badge tone={i?.status === "active" ? "success" : i?.status === "archived" ? "muted" : "warning"} dot className="capitalize">
                  {i?.status ?? "not in DB"}
                </Badge>
              </div>
            </Link>
          );
        })}
      </div>
    </AdminPage>
  );
}
