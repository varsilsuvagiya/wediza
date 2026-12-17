"use client";

import { useConfirm } from "@/components/admin/overlays";
import { useState, useTransition } from "react";
import { deleteCustomerMediaAction } from "@/features/media/actions";

/** Type the project code to delete its private originals. Used for the retention queue and for a verified customer request. */
export function DeleteMediaForm({ weddingId, reason, files }: { weddingId: string; reason: "retention" | "customer_request"; files?: number }) {
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const confirm = useConfirm();
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!(await confirm({ title: `Delete ${files ?? "all"} private original file(s)?`, description: "This cannot be undone.", confirmLabel: "Delete files" }))) return;
        start(async () => {
          const r = await deleteCustomerMediaAction(weddingId, { code, reason, note: note || undefined });
          setMsg(r.ok ? { tone: "ok", text: `Deleted ${r.files} file(s), ${r.mb} MB.` } : { tone: "error", text: r.error ?? "Failed." });
          if (r.ok) setCode("");
        });
      }}
    >
      <label className="text-xs text-fg-muted">
        Type the project code to confirm
        <input value={code} onChange={(e) => setCode(e.target.value)} required minLength={3} className="mt-1 block h-9 w-40 rounded-lg border border-line-strong bg-surface px-3 text-sm" placeholder="WD-2026-0001" />
      </label>
      {reason === "customer_request" && (
        <label className="text-xs text-fg-muted">
          How was the request verified?
          <input value={note} onChange={(e) => setNote(e.target.value)} required className="mt-1 block h-9 w-64 rounded-lg border border-line-strong bg-surface px-3 text-sm" placeholder="e.g. WhatsApp from the registered number" />
        </label>
      )}
      <button type="submit" disabled={pending || code.length < 3} className="h-9 rounded-lg bg-danger px-3.5 text-sm font-medium text-white disabled:opacity-50">
        {pending ? "Deleting…" : "Delete originals"}
      </button>
      {msg && <p role="status" className={msg.tone === "ok" ? "text-sm text-success" : "text-sm text-danger"}>{msg.text}</p>}
    </form>
  );
}
