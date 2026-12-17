"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { allowIpAction, blockIpAction, removeAllowAction, reviewEventAction, saveGuardSettingsAction, unblockIpAction, type SecurityResult } from "@/features/security/actions";
import type { GuardSettings } from "@/features/security/queries";
import { Button, inputClass, labelClass, selectClass } from "@/components/admin/ui";
import { toast, useConfirm } from "@/components/admin/overlays";
import { cn } from "@/lib/utils";

/*
 * Owner controls for the Security Center. Every action re-checks the owner role on the server;
 * `canEdit` only hides the controls for other admins. The actions don't revalidate a path, so a
 * successful change refreshes the page here.
 */

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<SecurityResult>, success: string, onOk?: () => void) =>
    new Promise<boolean>((resolve) =>
      start(async () => {
        const r = await fn();
        if (r.error) {
          toast(r.error, { type: "error" });
          resolve(false);
        } else {
          toast(success);
          onOk?.();
          router.refresh();
          resolve(true);
        }
      }),
    );
  return { pending, run };
}

const durations = [
  { v: "60", label: "1 hour" },
  { v: "1440", label: "24 hours" },
  { v: "10080", label: "7 days" },
  { v: "43200", label: "30 days" },
  { v: "", label: "Until lifted" },
];

export function BlockIpForm() {
  const { pending, run } = useRun();
  return (
    <form
      className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_9rem]"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const minutes = String(fd.get("minutes") ?? "");
        const ok = await run(() => blockIpAction({ ip: String(fd.get("ip") ?? ""), minutes: minutes ? Number(minutes) : null, reason: String(fd.get("reason") ?? "") }), "Address blocked");
        if (ok) form.reset();
      }}
    >
      <label className="block">
        <span className={labelClass}>IP address</span>
        <input name="ip" required placeholder="203.0.113.7" className={cn(inputClass, "mt-1.5 font-mono")} autoComplete="off" spellCheck={false} />
      </label>
      <label className="block">
        <span className={labelClass}>For</span>
        <select name="minutes" defaultValue="1440" className={cn(selectClass, "mt-1.5")}>
          {durations.map((d) => (
            <option key={d.label} value={d.v}>
              {d.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className={labelClass}>Reason</span>
        <input name="reason" required maxLength={300} placeholder="Scraping design pages" className={cn(inputClass, "mt-1.5")} />
      </label>
      <Button type="submit" variant="danger" pending={pending} className="justify-self-end sm:col-span-2">
        Block
      </Button>
    </form>
  );
}

export function AllowIpForm() {
  const { pending, run } = useRun();
  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-line p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const ok = await run(() => allowIpAction({ ip: String(fd.get("ip") ?? ""), note: String(fd.get("note") ?? "") || undefined }), "Address allow-listed");
        if (ok) form.reset();
      }}
    >
      <label className="block min-w-40 flex-1">
        <span className={labelClass}>IP address</span>
        <input name="ip" required placeholder="Office or home IP" className={cn(inputClass, "mt-1.5 font-mono")} autoComplete="off" spellCheck={false} />
      </label>
      <label className="block min-w-40 flex-[2]">
        <span className={labelClass}>Note</span>
        <input name="note" maxLength={200} placeholder="Studio office" className={cn(inputClass, "mt-1.5")} />
      </label>
      <Button type="submit" variant="secondary" pending={pending}>
        Allow
      </Button>
    </form>
  );
}

export function UnblockButton({ id, ip }: { id: string; ip: string }) {
  const { pending, run } = useRun();
  const confirm = useConfirm();
  return (
    <Button
      size="sm"
      variant="ghost"
      pending={pending}
      onClick={async () => {
        if (!(await confirm({ title: `Lift the block on ${ip}?`, description: "Requests from this address are served again right away.", confirmLabel: "Lift block", tone: "primary" }))) return;
        await run(() => unblockIpAction(id), "Block lifted");
      }}
    >
      Lift
    </Button>
  );
}

export function RemoveAllowButton({ ip }: { ip: string }) {
  const { pending, run } = useRun();
  const confirm = useConfirm();
  return (
    <Button
      size="sm"
      variant="ghost"
      pending={pending}
      onClick={async () => {
        if (!(await confirm({ title: `Remove ${ip} from the allow list?`, description: "It goes back to normal protection and can be throttled or blocked again.", confirmLabel: "Remove" }))) return;
        await run(() => removeAllowAction(ip), "Removed from the allow list");
      }}
    >
      Remove
    </Button>
  );
}

export function ReviewButtons({ id, ip, falsePositive }: { id: string; ip: string | null; falsePositive: boolean }) {
  const { pending, run } = useRun();
  const confirm = useConfirm();
  if (falsePositive)
    return (
      <Button size="sm" variant="ghost" pending={pending} onClick={() => run(() => reviewEventAction(id, { falsePositive: false }), "Review cleared")}>
        Undo
      </Button>
    );
  return (
    <Button
      size="sm"
      variant="ghost"
      pending={pending}
      onClick={async () => {
        const allow =
          !!ip &&
          (await confirm({
            title: "Also allow this address?",
            description: `Marking it a false positive. Allow-listing ${ip} lifts any block and stops future detections for it.`,
            confirmLabel: "Allow address too",
            cancelLabel: "Only mark",
            tone: "primary",
          }));
        await run(() => reviewEventAction(id, { falsePositive: true, allowAddress: allow }), allow ? "Marked false positive and allowed" : "Marked false positive");
      }}
    >
      False positive
    </Button>
  );
}

const fields: { key: keyof Omit<GuardSettings, "guard_enabled" | "updated_at">; name: string; label: string; hint: string; min: number; max: number }[] = [
  { key: "pages_per_minute", name: "pagesPerMinute", label: "Pages per minute", hint: "Per address, before scoring starts", min: 10, max: 5000 },
  { key: "distinct_per_minute", name: "distinctPerMinute", label: "Distinct items per minute", hint: "Designs, sites or previews opened", min: 3, max: 500 },
  { key: "distinct_per_10min", name: "distinctPer10Min", label: "Distinct items per 10 min", hint: "Slow, spread-out scraping", min: 5, max: 2000 },
  { key: "art_denied_per_10min", name: "artDeniedPer10Min", label: "Art refusals per 10 min", hint: "Denied print-art requests", min: 3, max: 500 },
  { key: "throttle_score", name: "throttleScore", label: "Throttle at score", hint: "Slows the address down", min: 10, max: 1000 },
  { key: "block_score", name: "blockScore", label: "Block at score", hint: "Must be ≥ the throttle score", min: 20, max: 2000 },
  { key: "block_minutes", name: "blockMinutes", label: "Auto-block minutes", hint: "How long an automatic block lasts", min: 1, max: 10080 },
  { key: "event_retention_days", name: "eventRetentionDays", label: "Keep events (days)", hint: "Full IPs are deleted after this", min: 7, max: 730 },
];

export function GuardSettingsForm({ settings, canEdit }: { settings: GuardSettings; canEdit: boolean }) {
  const { pending, run } = useRun();
  const confirm = useConfirm();
  const [enabled, setEnabled] = useState(settings.guard_enabled);
  return (
    <form
      className="space-y-5 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        if (!enabled && settings.guard_enabled && !(await confirm({ title: "Turn protection off?", description: "Scrapers are no longer scored, throttled or blocked until you turn it back on.", confirmLabel: "Turn off" }))) return;
        const input: Record<string, unknown> = { guardEnabled: enabled };
        for (const f of fields) input[f.name] = Number(fd.get(f.name));
        await run(() => saveGuardSettingsAction(input), "Protection settings saved");
      }}
    >
      <label className="flex items-center justify-between gap-4 rounded-lg border border-line bg-surface-2 px-4 py-3">
        <span>
          <span className="block text-sm font-medium">Scraper protection</span>
          <span className="block text-xs text-fg-subtle">Scores, throttles and blocks automated copying of designs and sites.</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={!canEdit}
          onClick={() => setEnabled((v) => !v)}
          className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50", enabled ? "bg-success" : "bg-line-strong")}
        >
          <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow-sm transition-transform", enabled && "translate-x-5")} />
          <span className="sr-only">Scraper protection</span>
        </button>
      </label>
      <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <legend className="sr-only">Thresholds</legend>
        {fields.map((f) => (
          <label key={f.key} className="block">
            <span className={labelClass}>{f.label}</span>
            <input name={f.name} type="number" required min={f.min} max={f.max} defaultValue={settings[f.key]} className={cn(inputClass, "mt-1.5 tabular-nums")} />
            <span className="mt-1 block text-xs text-fg-subtle">{f.hint}</span>
          </label>
        ))}
      </fieldset>
      {canEdit && (
        <div className="flex justify-end">
          <Button type="submit" pending={pending}>
            Save settings
          </Button>
        </div>
      )}
    </form>
  );
}
