import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createCustomer } from "@/features/customers/actions";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = { title: "New customer" };

export default async function NewCustomerPage() {
  await requireAdmin();
  return (
    <AdminPage className="max-w-2xl">
      <PageTitle title="New customer" back={{ href: "/admin/customers", label: "Customers" }} />
      <Card>
        <CustomerForm action={createCustomer} submitLabel="Create customer" />
      </Card>
    </AdminPage>
  );
}
