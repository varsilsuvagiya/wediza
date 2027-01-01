"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { convertToProject, regenerateFormLink, reopenForm, revokeForm } from "@/features/inquiries/admin-actions";
import { Button, Notice } from "@/components/admin/ui";
import { LinkResult } from "../../customers/[id]/send-form";

export function InquiryActions({ formId, status, revoked, weddingId, occasion }: { formId: string; status: string; revoked: boolean; weddingId: string | null; occasion: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  const run = (fn: () => Promise<{ error?: string; link?: string; weddingId?: string }>, success: string) =>
    start(async () => {
      setError(null);
      setDone(null);
      const r = await fn();
      if (r.error) setError(r.error);
      else if (r.weddingId) {
        router.push(`/admin/projects/${r.weddingId}`);
      } else {
        if (r.link) setLink(r.link);
        setDone(success);
        router.refresh();
      }
    });

  const open = ["sent", "opened", "draft"].includes(status);

  return (
    <div className="space-y-3 p-5">
      {status === "submitted" && (
        <>
          <Button className="w-full" pending={pending} onClick={() => run(() => convertToProject(formId), "Project created.")}>
            {weddingId ? "Update project from answers" : "Convert to project"}
          </Button>
          <Button variant="secondary" className="w-full" pending={pending} onClick={() => run(() => reopenForm(formId), "Form reopened. The customer can edit and resubmit using the same link.")}>
            Reopen for edits
          </Button>
        </>
      )}
      {status === "locked" && <Notice>This form has been converted to a project. Its answers are now project data.</Notice>}
      {weddingId && (
        <Link href={`/admin/projects/${weddingId}`} className="block text-center text-sm font-medium text-kumkum hover:underline">
          Open project →
        </Link>
      )}
      {(open || revoked) && status !== "locked" && (
        <Button variant="secondary" className="w-full" pending={pending} onClick={() => run(() => regenerateFormLink(formId), "New link created. The old link no longer works.")}>
          Generate new link
        </Button>
      )}
      {open && !revoked && (
        <Button variant="danger" className="w-full" pending={pending} onClick={() => run(() => revokeForm(formId), "Link revoked.")}>
          Revoke link
        </Button>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      {done && !link && <Notice tone="success">{done}</Notice>}
      {link && <LinkResult link={link} whatsapp={null} occasion={occasion} />}
    </div>
  );
}
