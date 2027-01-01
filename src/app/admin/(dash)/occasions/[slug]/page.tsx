import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { listOccasions, occasionsReady } from "@/features/occasions/queries";
import { AdminPage, PageTitle } from "@/components/admin/ui";
import { OccasionForm } from "../occasion-form";
import { loadOptions, MigrationNotice } from "../shared";

export const metadata: Metadata = { title: "Occasion" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

export default async function OccasionPage({ params }: PageProps<"/admin/occasions/[slug]">) {
  await requireAdmin();
  const { slug } = await params;
  const back = { href: "/admin/occasions", label: "Occasions" };
  if (!(await occasionsReady()))
    return (
      <AdminPage>
        <PageTitle title="Occasion" back={back} />
        <MigrationNotice />
      </AdminPage>
    );
  // Not getOccasion(): that falls back to the wedding for an unknown slug.
  const [occasions, options] = await Promise.all([listOccasions(), loadOptions(slug)]);
  const occasion = occasions.find((o) => o.slug === slug);
  if (!occasion) notFound();
  return (
    <AdminPage>
      <PageTitle title={occasion.name.en} description={`Slug: ${occasion.slug}`} back={back} />
      <OccasionForm key={slug} initial={occasion} nextOrder={occasion.sort_order} {...options} />
    </AdminPage>
  );
}
