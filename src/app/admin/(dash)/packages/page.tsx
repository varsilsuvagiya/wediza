import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { PackageEditor, AddonEditor } from "./editors";

export const metadata: Metadata = { title: "Packages" };

export default async function PackagesPage() {
  await requireAdmin();
  const db = await createClient();
  const [{ data: packages }, { data: addons }] = await Promise.all([
    db.from("packages").select("id, name, slug, description, price_paise, advance_percent, deliverables, revisions_included, hosting_days, features, active, sort_order").is("deleted_at", null).order("sort_order"),
    db.from("addons").select("id, name, slug, description, price_paise, active, sort_order").order("sort_order"),
  ]);

  return (
    <AdminPage className="max-w-4xl">
      <PageTitle title="Packages & add-ons" description="Used in quotes. Prices include tax. Changes don't alter quotes already saved." />
      <div className="space-y-4">
        {(packages ?? []).map((p) => (
          <PackageEditor key={p.id} initial={p} />
        ))}
        <PackageEditor initial={null} />
      </div>
      <Card title="Add-ons" className="mt-8">
        <div className="divide-y divide-black/[0.05]">
          {(addons ?? []).map((a) => (
            <AddonEditor key={a.id} initial={a} />
          ))}
          <AddonEditor initial={null} />
        </div>
      </Card>
    </AdminPage>
  );
}
