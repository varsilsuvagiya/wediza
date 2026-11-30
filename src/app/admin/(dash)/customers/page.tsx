import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listCustomers } from "@/features/customers/queries";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, EmptyState, ErrorBox, inputClass, LinkButton, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await listCustomers({ q, page });

  return (
    <AdminPage>
      <PageTitle
        title="Customers"
        description={result.ok ? `${result.total} total` : undefined}
        actions={
          <LinkButton href="/admin/customers/new">
            <Plus className="size-4" aria-hidden /> New customer
          </LinkButton>
        }
      />

      <form className="relative mb-4 max-w-md" role="search">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/35" aria-hidden />
        <input name="q" defaultValue={q} placeholder="Search name, phone, email, city" aria-label="Search customers" className={`${inputClass} pl-9`} />
      </form>

      {!result.ok ? (
        <ErrorBox title="Couldn't load customers" message={result.error} />
      ) : result.rows.length === 0 ? (
        <Card>
          <EmptyState
            title={q ? "No matches" : "No customers yet"}
            description={q ? `Nothing matches “${q}”.` : "Add a customer when someone contacts you, then send them a details form."}
            action={!q && <LinkButton href="/admin/customers/new">Add first customer</LinkButton>}
          />
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-black/[0.06] text-left text-xs text-black/50">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Name</th>
                  <th className="px-5 py-2.5 font-medium">Contact</th>
                  <th className="px-5 py-2.5 font-medium">City</th>
                  <th className="px-5 py-2.5 text-right font-medium">Projects</th>
                  <th className="px-5 py-2.5 font-medium">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {result.rows.map((c) => (
                  <tr key={c.id} className="hover:bg-black/[0.015]">
                    <td className="px-5 py-3">
                      <Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">
                        {c.full_name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-black/60">{c.phone ?? c.whatsapp ?? c.email ?? "—"}</td>
                    <td className="px-5 py-3 text-black/60">{c.city ?? "—"}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{c.projects}</td>
                    <td className="px-5 py-3 text-black/60">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} total={result.total} pageSize={result.pageSize} q={q} />
        </Card>
      )}
    </AdminPage>
  );
}

function Pagination({ page, total, pageSize, q }: { page: number; total: number; pageSize: number; q: string }) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  const href = (p: number) => `/admin/customers?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;
  return (
    <div className="flex items-center justify-between border-t border-black/[0.06] px-5 py-3 text-sm">
      <span className="text-black/50">
        Page {page} of {pages}
      </span>
      <div className="flex gap-2">
        {page > 1 && <LinkButton variant="secondary" href={href(page - 1)}>Previous</LinkButton>}
        {page < pages && <LinkButton variant="secondary" href={href(page + 1)}>Next</LinkButton>}
      </div>
    </div>
  );
}
