import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { inquiryFilters, listInquiries, type InquiryFilter } from "@/features/inquiries/queries";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, EmptyState, ErrorBox, LinkButton, LinkTabs, PageTitle } from "@/components/admin/ui";
import { Inbox } from "lucide-react";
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
      <LinkTabs label="Filter inquiries" className="mb-3" items={inquiryFilters.map((f) => ({ href: `/admin/inquiries?filter=${f}`, label: filterLabels[f], active: f === filter }))} />

      {!result.ok ? (
        <ErrorBox title="Couldn't load inquiries" message={result.error} />
      ) : result.rows.length === 0 ? (
        <Card>
          <EmptyState icon={<Inbox />} title={filter === "submitted" ? "Nothing to review" : "Nothing here"} description={filter === "submitted" ? "No submitted forms waiting for review." : "No inquiry forms match this filter."} />
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {result.rows.map((r) => {
              const expired = !r.submitted_at && new Date(r.expires_at) < now;
              return (
                <li key={r.id}>
                  <Link href={`/admin/inquiries/${r.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.customer?.full_name ?? "Unknown customer"}</p>
                      <p className="truncate text-xs text-fg-subtle">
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

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
