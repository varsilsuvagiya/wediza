import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createCustomer } from "@/features/customers/actions";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = { title: "New customer" };

export default async function NewCustomerPage() {
  await requireAdmin();
  return (
    <AdminPage>
      <PageTitle title="New customer" back={{ href: "/admin/customers", label: "Customers" }} />
      <Card>
        <CustomerForm action={createCustomer} submitLabel="Create customer" />
      </Card>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
