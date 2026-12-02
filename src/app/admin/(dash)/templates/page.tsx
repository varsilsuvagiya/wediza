import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { themeKeys } from "@/templates/engine/types";
import { themeMeta } from "@/templates/themes";
import { InvitationMock } from "@/components/marketing/invitation-mock";
import { AdminPage, PageTitle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Templates" };

export default async function TemplatesPage() {
  await requireAdmin();
  const data = await sql<{ key: string; status: string; versions: number }[]>`
    select t.key, t.status::text as status, (select count(*)::int from template_versions tv where tv.template_id = t.id) as versions
    from templates t where t.deleted_at is null`;
  const info = new Map(data.map((t) => [t.key, { status: t.status, versions: t.versions }]));

  return (
    <AdminPage>
      <PageTitle title="Templates" description="House designs. Edits create a new version; projects keep the version they were designed with." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {themeKeys.map((key) => {
          const i = info.get(key);
          return (
            <Link key={key} href={`/admin/templates/${key}`} className="group overflow-hidden rounded-xl border border-black/[0.06] bg-white hover:border-black/20">
              <div className="grid place-items-center bg-black/[0.03] px-10 pt-8">
                <div className="w-40 overflow-hidden rounded-t-xl shadow-md transition-transform group-hover:-translate-y-1">
                  <InvitationMock design={key} className="aspect-[9/12]" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{themeMeta[key].name}</p>
                  <p className="text-xs text-black/50">
                    {themeMeta[key].style} · {i?.versions ? `v${i.versions}` : "built-in"}
                  </p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-xs", i?.status === "active" ? "bg-emerald-50 text-emerald-800" : i?.status === "archived" ? "bg-black/[0.05] text-black/45" : "bg-amber-50 text-amber-800")}>
                  {i?.status ?? "not in DB"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </AdminPage>
  );
}
