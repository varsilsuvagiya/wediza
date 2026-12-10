"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Plus, Trash2 } from "lucide-react";
import { markQuoteSent, saveQuote } from "@/features/payments/actions";
import { quoteTotals } from "@/features/payments/logic";
import { formatPaise } from "@/lib/format";
import { Button, inputClass, Notice, textareaClass } from "@/components/admin/ui";

type Item = { addon_id: string | null; description: string; quantity: number; unit_price_paise: number };
type Quote = { package_id: string | null; items: Item[]; discount_paise: number; advance_paise: number; quote_note: string };

export function QuoteEditor({
  weddingId, packages, addons, initial, defaultPackageId, quoteSentAt, customerPhone, coupleName,
}: {
  weddingId: string; packages: { id: string; name: string; price_paise: number; advance_percent: number }[]; addons: { id: string; name: string; price_paise: number }[];
  initial: Quote | null; defaultPackageId: string | null; quoteSentAt: string | null; customerPhone: string | null; coupleName: string;
}) {
  const router = useRouter();
  const startPkg = packages.find((p) => p.id === (initial?.package_id ?? defaultPackageId)) ?? null;
  const [q, setQ] = useState<Quote>(
    initial ?? {
      package_id: startPkg?.id ?? null,
      items: startPkg ? [{ addon_id: null, description: startPkg.name, quantity: 1, unit_price_paise: startPkg.price_paise }] : [],
      discount_paise: 0,
      advance_paise: startPkg ? quoteTotals({ items: [{ unit_price_paise: startPkg.price_paise, quantity: 1 }], discount_paise: 0, advance_percent: startPkg.advance_percent }).advance : 0,
      quote_note: "",
    },
  );
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const pkg = packages.find((p) => p.id === q.package_id);
  const totals = useMemo(() => quoteTotals({ items: q.items, discount_paise: q.discount_paise, advance_percent: pkg?.advance_percent ?? 50 }), [q, pkg]);

  const setItem = (i: number, patch: Partial<Item>) => setQ((x) => ({ ...x, items: x.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
  const choosePackage = (id: string) => {
    const p = packages.find((x) => x.id === id);
    setQ((x) => {
      const rest = x.items.filter((it) => it.addon_id !== null || !packages.some((pp) => pp.name === it.description));
      const items = p ? [{ addon_id: null, description: p.name, quantity: 1, unit_price_paise: p.price_paise }, ...rest] : rest;
      return { ...x, package_id: p?.id ?? null, items, advance_paise: quoteTotals({ items, discount_paise: x.discount_paise, advance_percent: p?.advance_percent ?? 50 }).advance };
    });
  };

  const quoteText = [
    `Namaste! Here is your Wediza quote for ${coupleName}:`,
    ...q.items.map((i) => `• ${i.description}${i.quantity > 1 ? ` × ${i.quantity}` : ""}: ${formatPaise(i.unit_price_paise * i.quantity)}`),
    q.discount_paise ? `Discount: −${formatPaise(q.discount_paise)}` : null,
    `Total: ${formatPaise(totals.total)}`,
    `Advance to begin: ${formatPaise(q.advance_paise)}`,
    q.quote_note || null,
  ].filter(Boolean).join("\n");

  return (
    <div className="space-y-4 p-5">
      <label className="block text-sm">
        <span className="font-medium">Package</span>
        <select value={q.package_id ?? ""} onChange={(e) => choosePackage(e.target.value)} className={`${inputClass} mt-1.5`}>
          <option value="">Custom (no package)</option>
          {packages.map((p) => (
            <option key={p.id} value={p.id}>{p.name} · {formatPaise(p.price_paise)}</option>
          ))}
        </select>
      </label>

      <table className="w-full text-sm">
        <thead className="text-left text-xs text-black/50">
          <tr><th className="pb-1 font-medium">Item</th><th className="w-16 pb-1 font-medium">Qty</th><th className="w-28 pb-1 font-medium">Price ₹</th><th className="w-8" /></tr>
        </thead>
        <tbody>
          {q.items.map((it, i) => (
            <tr key={i}>
              <td className="py-1 pr-2"><input value={it.description} onChange={(e) => setItem(i, { description: e.target.value })} className={inputClass} aria-label="Item" /></td>
              <td className="py-1 pr-2"><input type="number" min={1} value={it.quantity} onChange={(e) => setItem(i, { quantity: Math.max(1, Number(e.target.value)) })} className={inputClass} aria-label="Quantity" /></td>
              <td className="py-1 pr-2"><input type="number" min={0} value={Math.round(it.unit_price_paise / 100)} onChange={(e) => setItem(i, { unit_price_paise: Math.max(0, Math.round(Number(e.target.value) * 100)) })} className={inputClass} aria-label="Price" /></td>
              <td><button type="button" onClick={() => setQ((x) => ({ ...x, items: x.items.filter((_, j) => j !== i) }))} className="grid size-8 place-items-center rounded text-black/40 hover:text-red-600" aria-label="Remove"><Trash2 className="size-4" /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap gap-2">
        <select value="" onChange={(e) => { const a = addons.find((x) => x.id === e.target.value); if (a) setQ((x) => ({ ...x, items: [...x.items, { addon_id: a.id, description: a.name, quantity: 1, unit_price_paise: a.price_paise }] })); }} className={`${inputClass} h-9 w-auto`} aria-label="Add add-on">
          <option value="">+ Add-on…</option>
          {addons.map((a) => <option key={a.id} value={a.id}>{a.name} · {formatPaise(a.price_paise)}</option>)}
        </select>
        <Button variant="secondary" onClick={() => setQ((x) => ({ ...x, items: [...x.items, { addon_id: null, description: "Custom item", quantity: 1, unit_price_paise: 0 }] }))}><Plus className="size-4" /> Custom line</Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm"><span className="text-black/60">Discount ₹</span><input type="number" min={0} value={Math.round(q.discount_paise / 100)} onChange={(e) => setQ((x) => ({ ...x, discount_paise: Math.max(0, Math.round(Number(e.target.value) * 100)) }))} className={`${inputClass} mt-1`} /></label>
        <label className="text-sm"><span className="text-black/60">Advance ₹</span><input type="number" min={0} value={Math.round(q.advance_paise / 100)} onChange={(e) => setQ((x) => ({ ...x, advance_paise: Math.max(0, Math.round(Number(e.target.value) * 100)) }))} className={`${inputClass} mt-1`} /></label>
      </div>
      <div className="flex justify-between rounded-lg bg-black/[0.03] px-3 py-2 text-sm">
        <span>Subtotal {formatPaise(totals.subtotal)}{q.discount_paise ? ` − ${formatPaise(q.discount_paise)}` : ""}</span>
        <strong>Total {formatPaise(totals.total)}</strong>
      </div>
      <textarea value={q.quote_note} onChange={(e) => setQ((x) => ({ ...x, quote_note: e.target.value }))} rows={2} maxLength={2000} placeholder="Note on the quote (optional)" className={textareaClass} aria-label="Quote note" />

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button pending={pending} disabled={q.items.length === 0} onClick={() => start(async () => {
          const r = await saveQuote(weddingId, { ...q, package_id: q.package_id || null });
          setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Quote saved." });
          if (r.ok) router.refresh();
        })}>{pending ? "Saving…" : "Save quote"}</Button>
        <a
          href={`https://wa.me/${customerPhone ? customerPhone.replace(/\D/g, "") : ""}?text=${encodeURIComponent(quoteText)}`}
          target="_blank" rel="noopener noreferrer"
          onClick={() => start(async () => { await markQuoteSent(weddingId); router.refresh(); })}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#1f7a4d] px-3.5 text-sm font-medium text-white"
        >
          <MessageCircle className="size-4" /> Send quote on WhatsApp
        </a>
      </div>
      {quoteSentAt && <p className="text-xs text-black/45">Quote sent {new Date(quoteSentAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}. Save before sending if you changed it.</p>}
    </div>
  );
}
