import type { Metadata } from "next";
import { SubmitButton } from "@/components/admin/submit-button";
import { EntityHistory } from "@/components/admin/entity-history";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCustomer } from "@/features/customers/queries";
import { archiveCustomer, updateCustomer } from "@/features/customers/actions";
import { activeOccasions } from "@/features/occasions/queries";
import { formatDate } from "@/lib/format";
import { projectTitle } from "@/lib/occasions";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminPage, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import { CustomerForm } from "../customer-form";
import { SendForm } from "./send-form";
import { FormStatusBadge } from "../../inquiries/form-status";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const customer = await getCustomer(id);
  if (!customer) notFound();

  const update = updateCustomer.bind(null, id);
  const archive = async () => {
    "use server";
    await archiveCustomer(id);
  };

  return (
    <AdminPage>
      <PageTitle
        title={customer.full_name}
        description={`Added ${formatDate(customer.created_at)}${customer.city ? ` · ${customer.city}` : ""}`}
        back={{ href: "/admin/customers", label: "Customers" }}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <Card title="Send details form">
            <SendForm customerId={id} whatsapp={customer.whatsapp ?? customer.phone} occasions={await activeOccasions()} />
          </Card>

          <Card title="Forms">
            {customer.forms.length === 0 ? (
              <EmptyState title="No forms sent yet" />
            ) : (
              <ul className="divide-y divide-line">
                {customer.forms.map((f) => (
                  <li key={f.id}>
                    <Link href={`/admin/inquiries/${f.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-surface-2">
                      <div>
                        <p className="text-sm font-medium">{f.label ?? "Details form"}</p>
                        <p className="text-xs text-fg-subtle">
                          Sent {formatDate(f.created_at)}
                          {f.submitted_at ? ` · submitted ${formatDate(f.submitted_at)}` : ` · expires ${formatDate(f.expires_at)}`}
                        </p>
                      </div>
                      <FormStatusBadge status={f.status} revoked={!!f.revoked_at} expired={!f.submitted_at && new Date(f.expires_at) < new Date()} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Projects" actions={<Link href={`/admin/projects/new?customer=${id}`} className="text-sm text-kumkum hover:underline">New project</Link>}>
            {customer.weddings.length === 0 ? (
              <EmptyState title="No projects yet" description="Convert a submitted form into a project." />
            ) : (
              <ul className="divide-y divide-line">
                {customer.weddings.map((w) => (
                  <li key={w.id}>
                    <Link href={`/admin/projects/${w.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-surface-2">
                    <div>
                      <p className="text-sm font-medium">{projectTitle(w, w.code)}</p>
                      <p className="text-xs text-fg-subtle">
                        {w.code}
                        {w.wedding_date ? ` · ${formatDate(w.wedding_date)}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={w.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Details">
            <CustomerForm action={update} initial={customer} submitLabel="Save changes" />
          </Card>
          <EntityHistory targets={[{ type: "customers", ids: [id] }]} />
          <form action={archive} className="flex justify-end">
            <SubmitButton variant="danger">
              Archive customer
            </SubmitButton>
          </form>
        </div>
      </div>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
