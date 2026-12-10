"use client";

import { useState, useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { revokePreview, sendPreview, setFeedbackResolved } from "@/features/previews/admin-actions";
import { Button, inputClass, Notice, textareaClass } from "@/components/admin/ui";
import { LinkResult } from "../../../customers/[id]/send-form";

export function SendPreview({ weddingId, hasDesign, hasPdf, customerPhone }: { weddingId: string; hasDesign: boolean; hasPdf: boolean; customerPhone: string | null }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [attachPdf, setAttachPdf] = useState(false);
  const [days, setDays] = useState(30);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (link)
    return (
      <div>
        <LinkResult link={link} whatsapp={customerPhone} />
        <div className="px-5 pb-5">
          <Button variant="ghost" onClick={() => setLink(null)}>
            Done
          </Button>
        </div>
      </div>
    );

  return (
    <div className="space-y-3 p-5">
      {!hasDesign && <Notice tone="error">Save a design first (Design page).</Notice>}
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} rows={3} placeholder="Note to the family (optional), e.g. “Here is the first draft. Please check all spellings.”" className={textareaClass} aria-label="Note to customer" />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className={`flex items-center gap-2 ${hasPdf ? "" : "text-black/35"}`}>
          <input type="checkbox" checked={attachPdf} disabled={!hasPdf} onChange={(e) => setAttachPdf(e.target.checked)} className="accent-kumkum" /> Attach latest Kankotri PDF
        </label>
        <label className="flex items-center gap-2">
          Link valid for
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${inputClass} h-8 w-28`}>
            {[7, 14, 30, 60, 90].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button
        disabled={pending || !hasDesign}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await sendPreview(weddingId, { message: message || undefined, attachPdf, expiresDays: days });
            if (r.error) setError(r.error);
            else {
              setLink(r.link ?? null);
              setMessage("");
              router.refresh();
            }
          })
        }
      >
        {pending ? "Creating…" : "Create preview link"}
      </Button>
      <p className="text-xs text-black/45">The preview shows the latest saved design with current content, frozen at this moment. Older open previews become read-only.</p>
    </div>
  );
}

export function RevisionActions({ weddingId, revisionId }: { weddingId: string; revisionId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Revoke this preview link? The family will no longer be able to open it.")) return;
        start(async () => {
          await revokePreview(weddingId, revisionId);
          router.refresh();
        });
      }}
      className="text-xs text-red-600 hover:underline"
    >
      Revoke
    </button>
  );
}

export function FeedbackToggle({ weddingId, feedbackId, resolved }: { weddingId: string; feedbackId: string; resolved: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [checked, setOptimisticChecked] = useOptimistic(resolved);
  return (
    <input
      type="checkbox"
      checked={checked}
      aria-busy={pending || undefined}
      onChange={(e) => {
        const next = e.target.checked;
        start(async () => {
          setOptimisticChecked(next);
          await setFeedbackResolved(weddingId, feedbackId, next);
          router.refresh();
        });
      }}
      className="mt-1 size-4 accent-emerald-600"
      aria-label={resolved ? "Mark as not done" : "Mark as done"}
      title="Done"
    />
  );
}
