import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminPage, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import { retentionQueue, RETENTION_MONTHS } from "@/features/media/retention";
import { DeleteMediaForm } from "./delete-form";
import { sql } from "@/lib/db/sql";
import { projectTitle } from "@/lib/occasions";

export const metadata: Metadata = { title: "Retention" };

const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;

export default async function RetentionPage() {
  await requireAdmin();
  const queue = await retentionQueue();
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from uploads where bucket = 'customer-private'`;
  return (
    <AdminPage>
      <PageTitle title="Retention" description={`Customer originals are kept while a project is active and for ${RETENTION_MONTHS} months after the wedding date. Nothing is deleted automatically: projects past that date are listed here and you approve each deletion.`} />
      <Card title={`Past the ${RETENTION_MONTHS}-month period (${queue.length})`}>
        {queue.length === 0 ? (
          <EmptyState title="Nothing is due" description={`No project has originals older than ${RETENTION_MONTHS} months after its wedding date. ${n} private file(s) are stored in total.`} />
        ) : (
          <ul className="divide-y divide-line">
            {queue.map((r) => (
              <li key={r.id} className="space-y-3 px-4 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">
                    {projectTitle({ groom_name: r.groom, bride_name: r.bride }, r.code)} <span className="ml-1 text-sm font-normal text-fg-subtle">{r.code}</span>
                  </p>
                  <p className="text-sm text-fg-muted">
                    Wedding {r.weddingDate ?? "date not set"} · due since {r.dueSince.slice(0, 10)} · {r.files} file(s), {mb(r.bytes)}
                  </p>
                </div>
                <DeleteMediaForm weddingId={r.id} reason="retention" files={r.files} />
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Delete on a verified customer request">
        <div className="space-y-3 px-4 py-4">
          <p className="text-sm text-fg-muted">
            Open the project, then use its code here. This deletes that project&apos;s private originals straight away, whatever the date. Record how the request was verified.
          </p>
          <CustomerRequest />
        </div>
      </Card>
    </AdminPage>
  );
}

async function CustomerRequest() {
  const recent = await sql<{ id: string; code: string; groom_name: string | null; bride_name: string | null }[]>`
    select id, code, groom_name, bride_name from weddings where deleted_at is null order by created_at desc limit 30`;
  return (
    <ul className="divide-y divide-line rounded-lg border border-line">
      {recent.map((w) => (
        <li key={w.id} className="space-y-2 px-3 py-3">
          <p className="text-sm font-medium">
            {projectTitle(w, w.code)} <span className="font-normal text-fg-subtle">{w.code}</span>
          </p>
          <DeleteMediaForm weddingId={w.id} reason="customer_request" />
        </li>
      ))}
    </ul>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
