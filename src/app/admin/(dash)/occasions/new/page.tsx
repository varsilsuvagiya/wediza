import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listOccasions, occasionsReady } from "@/features/occasions/queries";
import { AdminPage, PageTitle } from "@/components/admin/ui";
import { OccasionForm } from "../occasion-form";
import { loadOptions, MigrationNotice } from "../shared";

export const metadata: Metadata = { title: "New occasion" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

export default async function NewOccasionPage() {
  await requireAdmin();
  const title = <PageTitle title="New occasion" description="Starts as a draft. Choose designs, then make it active." back={{ href: "/admin/occasions", label: "Occasions" }} />;
  if (!(await occasionsReady()))
    return (
      <AdminPage>
        {title}
        <MigrationNotice />
      </AdminPage>
    );
  const [options, occasions] = await Promise.all([loadOptions(null), listOccasions()]);
  const nextOrder = Math.min(9999, Math.max(0, ...occasions.map((o) => o.sort_order)) + 10);
  return (
    <AdminPage>
      {title}
      <OccasionForm initial={null} nextOrder={nextOrder} {...options} />
    </AdminPage>
  );
}
