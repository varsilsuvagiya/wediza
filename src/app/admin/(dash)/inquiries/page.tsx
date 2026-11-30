import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { inquiryFilters, listInquiries, type InquiryFilter } from "@/features/inquiries/queries";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, EmptyState, ErrorBox, LinkButton, PageTitle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { FormStatusBadge } from "./form-status";

export const metadata: Metadata = { title: "Inquiries" };

const filterLabels: Record<InquiryFilter, string> = { all: "All", submitted: "To review", waiting: "Waiting on customer", converted: "Converted" };

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdmin();
  const sp = await searchParams;
  const filter: InquiryFilter = (inquiryFilters as readonly string[]).includes(String(sp.filter)) ? (sp.filter as InquiryFilter) : "submitted";
  const result = await listInquiries(filter);
  const now = new Date();

  return (
    <AdminPage>
      <PageTitle title="Inquiries" description="Details forms sent to customers" actions={<LinkButton href="/admin/customers" variant="secondary">Send a form from a customer</LinkButton>} />
      <nav className="mb-4 flex gap-1 overflow-x-auto" aria-label="Filter">
        {inquiryFilters.map((f) => (
          <Link
            key={f}
            href={`/admin/inquiries?filter=${f}`}
            aria-current={f === filter ? "page" : undefined}
            className={cn("rounded-lg px-3 py-1.5 text-sm whitespace-nowrap", f === filter ? "bg-ink text-white" : "text-black/60 hover:bg-black/[0.04]")}
          >
            {filterLabels[f]}
          </Link>
        ))}
      </nav>

      {!result.ok ? (
        <ErrorBox title="Couldn't load inquiries" message={result.error} />
      ) : result.rows.length === 0 ? (
        <Card>
          <EmptyState title="Nothing here" description={filter === "submitted" ? "No submitted forms waiting for review." : undefined} />
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-black/[0.05]">
            {result.rows.map((r) => {
              const expired = !r.submitted_at && new Date(r.expires_at) < now;
              return (
                <li key={r.id}>
                  <Link href={`/admin/inquiries/${r.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-black/[0.015]">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.customer?.full_name ?? "Unknown customer"}</p>
                      <p className="truncate text-xs text-black/50">
                        {r.label ?? "Details form"} · sent {formatDate(r.created_at)}
                        {r.submitted_at
                          ? ` · submitted ${formatDate(r.submitted_at)}`
                          : r.last_saved_at
                            ? ` · last edited ${formatDate(r.last_saved_at)}`
                            : r.opened_at
                              ? ` · opened ${formatDate(r.opened_at)}`
                              : " · not opened"}
                      </p>
                    </div>
                    <FormStatusBadge status={r.status} revoked={!!r.revoked_at} expired={expired} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </AdminPage>
  );
}
