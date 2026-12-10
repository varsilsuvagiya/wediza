"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, FileText, MessageCircle } from "lucide-react";
import { cancelPaymentLinkAction, createPaymentLinkAction, recordManualPayment, recordRefund } from "@/features/payments/actions";
import { formatPaise } from "@/lib/format";
import { Button, inputClass, Notice } from "@/components/admin/ui";

type Payment = { id: string; purpose: string; amount_paise: number; refunded_paise: number; status: string; method: string | null; receipt_no: string | null; paid_at: string | null; short_url: string | null; link_expires_at: string | null; note: string | null; created_at: string };

const statusStyle: Record<string, string> = {
  created: "bg-amber-50 text-amber-800", captured: "bg-emerald-50 text-emerald-800", failed: "bg-black/[0.05] text-black/45",
  refunded: "bg-red-50 text-red-700", partially_refunded: "bg-red-50 text-red-700", authorized: "bg-sky-50 text-sky-800",
};
const statusText: Record<string, string> = { created: "Awaiting payment", captured: "Received", failed: "Cancelled / expired", refunded: "Refunded", partially_refunded: "Partly refunded", authorized: "Authorised" };

export function PaymentsPanel({ weddingId, hasOrder, razorpay, suggested, payments, customerPhone }: { weddingId: string; hasOrder: boolean; razorpay: boolean; suggested: { advance: number; balance: number }; payments: Payment[]; customerPhone: string | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<"link" | "manual" | null>(null);
  const [purpose, setPurpose] = useState<"advance" | "balance" | "custom">(suggested.advance > 0 ? "advance" : "balance");
  const [amount, setAmount] = useState(Math.round((suggested.advance > 0 ? suggested.advance : suggested.balance) / 100));
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  if (!hasOrder) return <p className="p-5 text-sm text-black/45">Save a quote first.</p>;

  const pickPurpose = (p: typeof purpose) => {
    setPurpose(p);
    if (p === "advance") setAmount(Math.round(suggested.advance / 100));
    if (p === "balance") setAmount(Math.round(suggested.balance / 100));
  };
  const wa = (url: string, amt: number) => `https://wa.me/${customerPhone ? customerPhone.replace(/\D/g, "") : ""}?text=${encodeURIComponent(`Namaste! Here is your secure Wediza payment link for ${formatPaise(amt)}: ${url}`)}`;

  return (
    <div className="space-y-4 p-5">
      <div className="flex gap-2">
        <Button variant={mode === "link" ? "primary" : "secondary"} onClick={() => setMode(mode === "link" ? null : "link")}>Payment link</Button>
        <Button variant={mode === "manual" ? "primary" : "secondary"} onClick={() => setMode(mode === "manual" ? null : "manual")}>Record payment</Button>
      </div>

      {mode && (
        <form
          className="space-y-3 rounded-lg border border-black/[0.06] p-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const r =
                mode === "link"
                  ? await createPaymentLinkAction(weddingId, { purpose, amount_paise: Math.round(amount * 100), days: Number(fd.get("days")) })
                  : await recordManualPayment(weddingId, { purpose, amount_paise: Math.round(amount * 100), method: fd.get("method"), paid_on: fd.get("paid_on"), note: fd.get("note") || undefined });
              setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: mode === "link" ? "Payment link created." : "Payment recorded." });
              if (r.ok) {
                setMode(null);
                router.refresh();
              }
            });
          }}
        >
          {mode === "link" && !razorpay && <Notice tone="error">Razorpay keys are not set. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to use payment links.</Notice>}
          <div className="flex gap-1 text-sm">
            {(["advance", "balance", "custom"] as const).map((p) => (
              <button key={p} type="button" onClick={() => pickPurpose(p)} className={`rounded-md px-2.5 py-1 capitalize ${purpose === p ? "bg-ink text-white" : "bg-black/[0.04]"}`}>{p}</button>
            ))}
          </div>
          <label className="block text-sm">
            <span className="text-black/60">Amount ₹</span>
            <input type="number" min={1} required value={amount} onChange={(e) => setAmount(Number(e.target.value))} className={`${inputClass} mt-1`} />
          </label>
          {mode === "link" ? (
            <label className="block text-sm">
              <span className="text-black/60">Link valid for</span>
              <select name="days" defaultValue="7" className={`${inputClass} mt-1`}>{[3, 7, 14, 30].map((d) => <option key={d} value={d}>{d} days</option>)}</select>
            </label>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm"><span className="text-black/60">Method</span>
                <select name="method" className={`${inputClass} mt-1`}>
                  <option value="upi_direct">UPI (direct)</option><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option><option value="cheque">Cheque</option><option value="other">Other</option>
                </select>
              </label>
              <label className="text-sm"><span className="text-black/60">Date</span><input name="paid_on" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className={`${inputClass} mt-1`} /></label>
              <input name="note" maxLength={500} placeholder="Reference / note" className={`${inputClass} col-span-2`} aria-label="Note" />
            </div>
          )}
          <Button type="submit" pending={pending} disabled={(mode === "link" && !razorpay)}>{pending ? "Working…" : mode === "link" ? "Create Razorpay link" : "Record payment"}</Button>
        </form>
      )}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      {payments.length === 0 ? (
        <p className="text-sm text-black/45">No payments yet.</p>
      ) : (
        <ul className="divide-y divide-black/[0.05] rounded-lg border border-black/[0.06]">
          {payments.map((p) => (
            <li key={p.id} className="space-y-1.5 px-3 py-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium tabular-nums">{formatPaise(p.amount_paise)} <span className="font-normal capitalize text-black/50">· {p.purpose}</span></span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${statusStyle[p.status] ?? ""}`}>{statusText[p.status] ?? p.status}</span>
              </div>
              <p className="text-xs text-black/50">
                {p.receipt_no}
                {p.method ? ` · ${p.method.replace("_", " ")}` : ""}
                {p.paid_at ? ` · paid ${new Date(p.paid_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}` : ""}
                {p.refunded_paise ? ` · refunded ${formatPaise(p.refunded_paise)}` : ""}
                {p.note ? ` · ${p.note}` : ""}
              </p>
              <div className="flex flex-wrap gap-3 text-xs">
                {p.status === "created" && p.short_url && (
                  <>
                    <button type="button" onClick={() => navigator.clipboard.writeText(p.short_url!)} className="inline-flex items-center gap-1 text-kumkum hover:underline"><Copy className="size-3" /> Copy link</button>
                    <a href={wa(p.short_url, p.amount_paise)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-kumkum hover:underline"><MessageCircle className="size-3" /> WhatsApp</a>
                    <button type="button" disabled={pending} onClick={() => start(async () => { const r = await cancelPaymentLinkAction(weddingId, p.id); setMsg(r.error ? { tone: "error", text: r.error } : null); router.refresh(); })} className="text-red-600 hover:underline">Cancel link</button>
                  </>
                )}
                {["captured", "partially_refunded", "refunded"].includes(p.status) && (
                  <a href={`/api/admin/payments/${p.id}/receipt`} className="inline-flex items-center gap-1 text-kumkum hover:underline"><FileText className="size-3" /> Receipt PDF</a>
                )}
                {["captured", "partially_refunded"].includes(p.status) && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      const v = prompt(`Refund amount in ₹ (max ${Math.round((p.amount_paise - p.refunded_paise) / 100)}). Issue the refund in Razorpay/bank first; this only records it.`);
                      if (!v) return;
                      start(async () => { const r = await recordRefund(weddingId, p.id, Math.round(Number(v) * 100)); setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Refund recorded." }); router.refresh(); });
                    }}
                    className="text-black/50 hover:underline"
                  >
                    Record refund
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-black/45">Online payments are marked received only when Razorpay confirms them to the server (signed webhook), never from the customer&apos;s browser.</p>
    </div>
  );
}
