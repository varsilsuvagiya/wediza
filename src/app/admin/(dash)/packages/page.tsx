import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { PackageEditor, AddonEditor } from "./editors";

export const metadata: Metadata = { title: "Packages" };

export default async function PackagesPage() {
  await requireAdmin();
  const [packages, addons] = await Promise.all([
    sql<{ id: string; name: string; slug: string; description: string | null; price_paise: number; advance_percent: number; deliverables: string[]; revisions_included: number; hosting_days: number | null; features: string[]; active: boolean; sort_order: number }[]>`
      select id, name, slug, description, price_paise, advance_percent, deliverables::text[] as deliverables, revisions_included, hosting_days, features, active, sort_order
      from packages where deleted_at is null order by sort_order`,
    sql<{ id: string; name: string; slug: string; description: string | null; price_paise: number; active: boolean; sort_order: number }[]>`
      select id, name, slug, description, price_paise, active, sort_order from addons order by sort_order`,
  ]);

  return (
    <AdminPage>
      <PageTitle title="Packages & add-ons" description="Used in quotes. Prices include tax. Changes don't alter quotes already saved." />
      <div className="space-y-4">
        {(packages ?? []).map((p) => (
          <PackageEditor key={p.id} initial={p} />
        ))}
        <PackageEditor initial={null} />
      </div>
      <Card title="Add-ons" className="mt-8">
        <div className="divide-y divide-line">
          {(addons ?? []).map((a) => (
            <AddonEditor key={a.id} initial={a} />
          ))}
          <AddonEditor initial={null} />
        </div>
      </Card>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
