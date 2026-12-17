import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listCustomers } from "@/features/customers/queries";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, EmptyState, ErrorBox, inputClass, LinkButton, PageTitle, Pagination, Table, TBody, Td, Th, THead, Tr } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Customers" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await listCustomers({ q, page });
  const href = (p: number) => {
    const s = new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) }).toString();
    return `/admin/customers${s ? `?${s}` : ""}`;
  };

  return (
    <AdminPage>
      <PageTitle
        title="Customers"
        description={result.ok ? `${result.total} total` : undefined}
        actions={
          <LinkButton href="/admin/customers/new">
            <Plus aria-hidden /> New customer
          </LinkButton>
        }
      />

      <form className="relative mb-4 max-w-md" role="search">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
        <input name="q" defaultValue={q} placeholder="Search name, phone, email, city" aria-label="Search customers" className={`${inputClass} pl-9`} />
      </form>

      {!result.ok ? (
        <ErrorBox title="Couldn't load customers" message={result.error} />
      ) : result.rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users />}
            title={q ? "No matches" : "No customers yet"}
            description={q ? `Nothing matches “${q}”.` : "Add a customer when someone contacts you, then send them a details form."}
            action={
              q ? (
                <LinkButton variant="secondary" href="/admin/customers">
                  Clear search
                </LinkButton>
              ) : (
                <LinkButton href="/admin/customers/new">
                  <Plus aria-hidden /> Add first customer
                </LinkButton>
              )
            }
          />
        </Card>
      ) : (
        <Card>
          <Table>
            <THead>
              <Th>Name</Th>
              <Th>Contact</Th>
              <Th>City</Th>
              <Th align="right">Projects</Th>
              <Th>Added</Th>
            </THead>
            <TBody>
              {result.rows.map((c) => (
                <Tr key={c.id}>
                  <Td>
                    <Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">
                      {c.full_name}
                    </Link>
                  </Td>
                  <Td className="text-fg-muted">{c.phone ?? c.whatsapp ?? c.email ?? "—"}</Td>
                  <Td className="text-fg-muted">{c.city ?? "—"}</Td>
                  <Td align="right">{c.projects}</Td>
                  <Td className="whitespace-nowrap text-fg-muted">{formatDate(c.created_at)}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
          <Pagination page={page} pageSize={result.pageSize} total={result.total} href={href} />
        </Card>
      )}
    </AdminPage>
  );
}
