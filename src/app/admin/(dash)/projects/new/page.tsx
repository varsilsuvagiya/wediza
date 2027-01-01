import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createProject } from "@/features/projects/actions";
import { projectFormOptions } from "@/features/projects/queries";
import { AdminPage, Card, EmptyState, LinkButton, PageTitle } from "@/components/admin/ui";
import { ProjectForm } from "../project-form";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage({ searchParams }: PageProps<"/admin/projects/new">) {
  await requireAdmin();
  const sp = await searchParams;
  const { customers, packages, occasions } = await projectFormOptions();
  const customerId = typeof sp.customer === "string" ? sp.customer : undefined;

  return (
    <AdminPage>
      <PageTitle title="New project" back={{ href: "/admin/projects", label: "Projects" }} description="Usually created by converting a submitted form. Use this for projects you start manually." />
      <Card>
        {customers.length === 0 ? (
          <EmptyState title="Add a customer first" action={<LinkButton href="/admin/customers/new">New customer</LinkButton>} />
        ) : (
          <ProjectForm action={createProject} customers={customers} packages={packages} occasions={occasions} initial={{ customer_id: customerId }} submitLabel="Create project" />
        )}
      </Card>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
