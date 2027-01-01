import { SignedLinkRefresher } from "@/components/signed-link-refresher";
import { isR2 } from "@/lib/storage-layout";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getInquiry } from "@/features/inquiries/queries";
import { eventKindLabels, type EventInput, type FieldDef } from "@/features/inquiries/form-schema";
import { getOccasion } from "@/features/occasions/queries";
import { signedUrls } from "@/lib/storage";
import { formatDate } from "@/lib/format";
import { AdminPage, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import { FormStatusBadge } from "../form-status";
import { InquiryActions } from "./inquiry-actions";

export const metadata: Metadata = { title: "Inquiry" };

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();

  const urls = await signedUrls("customer-private", inquiry.uploads.map((u) => u.path), 900);
  const expired = !inquiry.submitted_at && new Date(inquiry.expires_at) < new Date();
  const hasData = Object.keys(inquiry.data).length > 0;

  return (
    <AdminPage>
      {isR2() && <SignedLinkRefresher endpoint={`/api/admin/links?form=${inquiry.id}`} />}
      <PageTitle
        title={inquiry.customer?.full_name ?? "Inquiry"}
        description={
          <>
            {inquiry.label ?? "Details form"} · sent {formatDate(inquiry.created_at)}
            {inquiry.submitted_at ? ` · submitted ${formatDate(inquiry.submitted_at)}` : ""} ·{" "}
            <FormStatusBadge status={inquiry.status} revoked={!!inquiry.revoked_at} expired={expired} />
          </>
        }
        back={{ href: "/admin/inquiries", label: "Inquiries" }}
        actions={
          inquiry.customer && (
            <Link href={`/admin/customers/${inquiry.customer.id}`} className="text-sm text-fg-muted hover:text-fg">
              View customer →
            </Link>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {!inquiry.schema ? (
            <Card>
              <EmptyState title="Form definition is invalid" />
            </Card>
          ) : !hasData ? (
            <Card>
              <EmptyState title="No answers yet" description="The customer hasn't saved anything in this form." />
            </Card>
          ) : (
            inquiry.schema.sections.map((section) => {
              const fields = section.fields.filter((f) => f.enabled);
              if (fields.length === 0) return null;
              return (
                <Card key={section.key} title={section.title.en}>
                  <dl className="divide-y divide-line">
                    {fields.map((f) => (
                      <div key={f.key} className="grid gap-1 px-5 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="text-sm text-fg-subtle">{f.label.en}</dt>
                        <dd className="text-sm">
                          <Answer field={f} value={inquiry.data[f.key]} uploads={inquiry.uploads.filter((u) => u.field_key === f.key).map((u) => ({ id: u.id, url: urls.get(u.path) }))} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              );
            })
          )}
        </div>

        <aside className="space-y-4">
          <Card title="Actions">
            <InquiryActions formId={inquiry.id} status={inquiry.status} revoked={!!inquiry.revoked_at} weddingId={inquiry.wedding_id} occasion={(await getOccasion(inquiry.occasion)).name.en} />
          </Card>
          <p className="px-1 text-xs text-fg-subtle">Photo links expire after 15 minutes. Reload the page to refresh them.</p>
        </aside>
      </div>
    </AdminPage>
  );
}

function Answer({ field, value, uploads }: { field: FieldDef; value: unknown; uploads: { id: string; url?: string }[] }) {
  const empty = <span className="text-fg-subtle">—</span>;
  if (field.type === "files") {
    if (uploads.length === 0) return empty;
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {uploads.map((u) =>
          u.url ? (
            <a key={u.id} href={u.url} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden rounded-lg bg-surface-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL */}
              <img src={u.url} alt="" className="size-full object-cover" />
            </a>
          ) : (
            <div key={u.id} className="aspect-square rounded-lg bg-surface-3" />
          ),
        )}
      </div>
    );
  }
  if (field.type === "events") {
    const events = (value as EventInput[] | undefined) ?? [];
    if (events.length === 0) return empty;
    return (
      <ol className="space-y-3">
        {events.map((e, i) => (
          <li key={i} className="rounded-lg border border-line p-3">
            <p className="font-medium">{e.kind === "custom" && e.name ? e.name : eventKindLabels[e.kind]?.en}</p>
            <p className="text-fg-muted">
              {[e.date && formatDate(e.date), [e.start_time, e.end_time].filter(Boolean).join("–"), e.venue].filter(Boolean).join(" · ") || "No date or venue yet"}
            </p>
            {e.address && <p className="text-fg-muted">{e.address}</p>}
            {e.dress_code && <p className="text-fg-muted">Dress code: {e.dress_code}</p>}
            {e.description && <p className="mt-1 whitespace-pre-line">{e.description}</p>}
            {e.maps_url && (
              <a href={e.maps_url} target="_blank" rel="noopener noreferrer nofollow" className="text-kumkum hover:underline">
                Open map
              </a>
            )}
          </li>
        ))}
      </ol>
    );
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return empty;
    return <>{value.map((v) => field.options?.find((o) => o.value === v)?.label.en ?? String(v)).join(", ")}</>;
  }
  if (typeof value !== "string" || !value) return empty;
  if (field.type === "url")
    return (
      <a href={value} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-kumkum hover:underline">
        {value}
      </a>
    );
  if (field.type === "date") return <>{formatDate(value)}</>;
  return <span className="whitespace-pre-line">{value}</span>;
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
