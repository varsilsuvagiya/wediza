"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAddon, savePackage } from "@/features/payments/actions";
import { Button, Card, inputClass, Notice, textareaClass } from "@/components/admin/ui";

const kinds = [
  ["website", "Website"],
  ["pdf", "Kankotri PDF"],
  ["animation", "Animated opening"],
  ["qr", "QR code"],
  ["video", "Video"],
] as const;

type Pkg = { id: string; name: string; slug: string; description: string | null; price_paise: number; advance_percent: number; deliverables: string[]; revisions_included: number; hosting_days: number | null; features: unknown; active: boolean; sort_order: number };
const rupees = (p: number) => String(Math.round(p / 100));

export function PackageEditor({ initial }: { initial: Pkg | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  if (!initial && !open)
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        + New package
      </Button>
    );

  const features = Array.isArray(initial?.features) ? (initial.features as string[]) : [];
  return (
    <Card title={initial ? undefined : "New package"}>
      <form
        className="space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const hosting = String(fd.get("hosting_days") ?? "").trim();
          start(async () => {
            const r = await savePackage(initial?.id ?? null, {
              name: fd.get("name"),
              slug: fd.get("slug"),
              description: fd.get("description"),
              price_paise: Math.round(Number(fd.get("price")) * 100),
              advance_percent: Number(fd.get("advance_percent")),
              deliverables: fd.getAll("deliverables"),
              revisions_included: Number(fd.get("revisions_included")),
              hosting_days: hosting ? Number(hosting) : null,
              features: String(fd.get("features") ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
              active: fd.get("active") === "on",
              sort_order: Number(fd.get("sort_order")),
            });
            setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Saved." });
            if (r.ok) {
              if (!initial) setOpen(false);
              router.refresh();
            }
          });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
          <L label="Name"><input name="name" required defaultValue={initial?.name} className={inputClass} /></L>
          <L label="Price (₹)"><input name="price" type="number" min={0} step={1} required defaultValue={initial ? rupees(initial.price_paise) : ""} className={inputClass} /></L>
          <L label="Advance %"><input name="advance_percent" type="number" min={0} max={100} defaultValue={initial?.advance_percent ?? 50} className={inputClass} /></L>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <L label="Slug"><input name="slug" required pattern="[a-z0-9-]+" defaultValue={initial?.slug} className={inputClass} /></L>
          <L label="Revisions"><input name="revisions_included" type="number" min={0} defaultValue={initial?.revisions_included ?? 2} className={inputClass} /></L>
          <L label="Hosting days (blank = lifetime)"><input name="hosting_days" type="number" min={1} defaultValue={initial?.hosting_days ?? ""} className={inputClass} /></L>
          <L label="Order"><input name="sort_order" type="number" min={0} defaultValue={initial?.sort_order ?? 0} className={inputClass} /></L>
        </div>
        <L label="Description"><input name="description" defaultValue={initial?.description ?? ""} className={inputClass} /></L>
        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="mb-1 text-sm font-medium">Deliverables</legend>
          {kinds.map(([k, label]) => (
            <label key={k} className="flex items-center gap-1.5">
              <input type="checkbox" name="deliverables" value={k} defaultChecked={initial ? initial.deliverables.includes(k) : k === "website"} className="accent-kumkum" /> {label}
            </label>
          ))}
        </fieldset>
        <L label="Features (one per line, shown on pricing)"><textarea name="features" rows={3} defaultValue={features.join("\n")} className={textareaClass} /></L>
        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={initial?.active ?? true} className="accent-kumkum" /> Active
          </label>
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save package"}</Button>
        </div>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      </form>
    </Card>
  );
}

type Addon = { id: string; name: string; slug: string; description: string | null; price_paise: number; active: boolean; sort_order: number };

export function AddonEditor({ initial }: { initial: Addon | null }) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="grid items-end gap-2 px-5 py-3 sm:grid-cols-[2fr_1.3fr_1fr_auto_auto]"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveAddon(initial?.id ?? null, {
            name: fd.get("name"), slug: fd.get("slug"), description: initial?.description ?? "", price_paise: Math.round(Number(fd.get("price")) * 100),
            active: fd.get("active") === "on", sort_order: initial?.sort_order ?? 99,
          });
          setMsg(r.error ?? "Saved");
          if (r.ok) {
            if (!initial) e.currentTarget?.reset();
            router.refresh();
          }
        });
      }}
    >
      <L label={initial ? "" : "New add-on"}><input name="name" required placeholder="Name" defaultValue={initial?.name} className={inputClass} /></L>
      <L label=""><input name="slug" required pattern="[a-z0-9-]+" placeholder="slug" defaultValue={initial?.slug} className={inputClass} /></L>
      <L label=""><input name="price" type="number" min={0} required placeholder="₹" defaultValue={initial ? rupees(initial.price_paise) : ""} className={inputClass} /></L>
      <label className="flex h-10 items-center gap-1.5 text-sm"><input type="checkbox" name="active" defaultChecked={initial?.active ?? true} className="accent-kumkum" /> Active</label>
      <div className="flex items-center gap-2">
        <Button type="submit" variant="secondary" disabled={pending}>{initial ? "Save" : "Add"}</Button>
        {msg && <span className="text-xs text-black/50">{msg}</span>}
      </div>
    </form>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      {label && <span className="text-black/60">{label}</span>}
      <div className={label ? "mt-1" : ""}>{children}</div>
    </label>
  );
}
