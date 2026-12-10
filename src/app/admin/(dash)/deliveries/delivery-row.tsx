"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addDeliverable, setDelivered } from "@/features/payments/actions";
import { inputClass } from "@/components/admin/ui";

const labels: Record<string, string> = { website: "Website", pdf: "Kankotri PDF", qr: "QR code", animation: "Animated opening", video: "Video" };
const howTo: Record<string, string> = {
  website: "Publish from the project's Website page",
  pdf: "Generate from the project's Kankotri page",
  qr: "Created automatically when the website is published",
  animation: "Part of the website: choose an opening in Design",
  video: "Add a link to the video file",
};

export function DeliveryRow({ weddingId, kind, owed, item }: { weddingId: string; kind: string; owed: boolean; item: { id: string; status: string; url: string | null; delivered_at: string | null } | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [url, setUrl] = useState("");
  const [err, setErr] = useState<string | null>(null);
  // Optimistic: the tick flips immediately; it reverts on its own if the server refresh disagrees.
  const [delivered, setOptimisticDelivered] = useOptimistic(item?.status === "delivered");
  const href = item ? (kind === "pdf" ? `/api/admin/deliverables/${item.id}/download` : item.url) : null;

  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-2.5 text-sm">
      <input
        type="checkbox"
        checked={delivered}
        disabled={!item}
        aria-busy={pending || undefined}
        onChange={(e) => {
          const next = e.target.checked;
          start(async () => {
            setOptimisticDelivered(next);
            await setDelivered(item!.id, next);
            router.refresh();
          });
        }}
        className="size-4 accent-emerald-600"
        aria-label={`${labels[kind] ?? kind} delivered`}
        title={item ? "Delivered to the family" : "Not ready yet"}
      />
      <span className="w-36 font-medium">{labels[kind] ?? kind}{!owed && <span className="ml-1 text-xs font-normal text-black/40">(extra)</span>}</span>
      <span className="min-w-0 flex-1 text-black/55">
        {!item ? (
          kind === "video" ? (
            <span className="flex gap-2">
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://drive.google.com/…" className={`${inputClass} h-8 max-w-xs`} aria-label="Video link" />
              <button type="button" disabled={pending || !url} onClick={() => start(async () => { const r = await addDeliverable(weddingId, "video", url); setErr(r.error ?? null); router.refresh(); })} className="text-kumkum hover:underline disabled:opacity-40">Add</button>
              {err && <span className="text-red-600">{err}</span>}
            </span>
          ) : (
            <span className="text-black/40">Not ready · {howTo[kind]}</span>
          )
        ) : (
          <>
            {delivered ? (item.delivered_at ? `Delivered ${new Date(item.delivered_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}` : "Delivered") : "Ready"}
            {href && <a href={href} target="_blank" rel="noopener noreferrer" className="ml-2 text-kumkum hover:underline">Open</a>}
          </>
        )}
      </span>
    </li>
  );
}
