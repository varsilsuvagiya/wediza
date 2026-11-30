"use client";

import { useActionState } from "react";
import type { ActionState } from "@/features/customers/schema";
import { statusMeta, weddingStatuses, type WeddingStatus } from "@/lib/workflow";
import { Button, inputClass, Notice } from "@/components/admin/ui";

export function StatusControl({ current, action }: { current: WeddingStatus; action: (prev: ActionState, fd: FormData) => Promise<ActionState> }) {
  const [state, formAction, pending] = useActionState(action, {});
  const idx = weddingStatuses.indexOf(current);
  const next = current === "cancelled" || current === "completed" ? null : weddingStatuses[idx + 1];

  return (
    <form action={formAction} className="space-y-3 p-5">
      <div className="flex flex-wrap gap-2">
        <select name="status" defaultValue={next ?? current} key={current} aria-label="New status" className={`${inputClass} flex-1`}>
          {weddingStatuses.map((s) => (
            <option key={s} value={s}>
              {statusMeta[s].label}
              {s === current ? " (current)" : s === next ? " (next)" : ""}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={pending}>
          {pending ? "Updating…" : "Update status"}
        </Button>
      </div>
      <input name="note" maxLength={1000} placeholder="Note (optional), e.g. “Sent quote on WhatsApp”" aria-label="Note" className={inputClass} key={`n-${current}`} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
    </form>
  );
}
