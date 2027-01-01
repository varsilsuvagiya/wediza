import "server-only";
import { sql } from "@/lib/db/sql";
import { themeKeys } from "@/templates/engine/types";
import { Notice } from "@/components/admin/ui";

export type DesignOption = { key: string; name: string; status: string | null; checked: boolean };
export type PackageOption = { id: string; name: string; active: boolean; checked: boolean };

/** Designs and packages for the form, ticked when they are offered for `slug` (null: none yet). */
export async function loadOptions(slug: string | null): Promise<{ designs: DesignOption[]; packages: PackageOption[] }> {
  const [templates, packages] = await Promise.all([
    sql<{ key: string; name: string; status: string; checked: boolean }[]>`
      select key, name, status::text as status, coalesce(${slug}::text = any(occasions), false) as checked
      from templates where deleted_at is null`,
    sql<PackageOption[]>`
      select id, name, active, coalesce(${slug}::text = any(occasions), false) as checked
      from packages where deleted_at is null order by sort_order, name`,
  ]);
  const byKey = new Map(templates.map((t) => [t.key, t]));
  return {
    designs: themeKeys.map((key) => {
      const t = byKey.get(key);
      return { key, name: t?.name ?? key, status: t?.status ?? null, checked: t?.checked ?? false };
    }),
    packages: packages.map((p) => ({ id: p.id, name: p.name, active: p.active, checked: p.checked })),
  };
}

export function MigrationNotice() {
  return (
    <Notice tone="warning">
      Occasions aren&apos;t set up in the database yet. Apply the migration <code>20270101000001_occasions.sql</code> first. Until then every project is a wedding.
    </Notice>
  );
}
