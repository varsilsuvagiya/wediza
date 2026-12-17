"use client";

import { useState, useTransition } from "react";
import { Copy, FileText, MessageCircle } from "lucide-react";
import { cancelPaymentLinkAction, createPaymentLinkAction, recordManualPayment, recordRefund } from "@/features/payments/actions";
import { formatPaise } from "@/lib/format";
import { Badge, Button, inputClass, labelClass, Notice, type Tone } from "@/components/admin/ui";
import { Modal, toast, useConfirm } from "@/components/admin/overlays";

type Payment = { id: string; purpose: string; amount_paise: number; refunded_paise: number; status: string; method: string | null; receipt_no: string | null; paid_at: string | null; short_url: string | null; link_expires_at: string | null; note: string | null; created_at: string };

const statusTone: Record<string, Tone> = { created: "warning", captured: "success", failed: "muted", refunded: "danger", partially_refunded: "danger", authorized: "info" };
const statusText: Record<string, string> = { created: "Awaiting payment", captured: "Received", failed: "Cancelled / expired", refunded: "Refunded", partially_refunded: "Partly refunded", authorized: "Authorised" };

export function PaymentsPanel({ weddingId, hasOrder, razorpay, suggested, payments, customerPhone }: { weddingId: string; hasOrder: boolean; razorpay: boolean; suggested: { advance: number; balance: number }; payments: Payment[]; customerPhone: string | null }) {
  const [mode, setMode] = useState<"link" | "manual" | null>(null);
  const [purpose, setPurpose] = useState<"advance" | "balance" | "custom">(suggested.advance > 0 ? "advance" : "balance");
  const [amount, setAmount] = useState(Math.round((suggested.advance > 0 ? suggested.advance : suggested.balance) / 100));
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [refundFor, setRefundFor] = useState<Payment | null>(null);
  const [refundError, setRefundError] = useState<string | null>(null);
  const confirm = useConfirm();

  if (!hasOrder) return <p className="p-5 text-sm text-fg-subtle">Save a quote first.</p>;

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
          className="space-y-3 rounded-lg border border-line p-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const r =
                mode === "link"
                  ? await createPaymentLinkAction(weddingId, { purpose, amount_paise: Math.round(amount * 100), days: Number(fd.get("days")) })
                  : await recordManualPayment(weddingId, { purpose, amount_paise: Math.round(amount * 100), method: fd.get("method"), paid_on: fd.get("paid_on"), note: fd.get("note") || undefined });
              if (r.error) setMsg({ tone: "error", text: r.error });
              else {
                setMsg(null);
                toast(mode === "link" ? "Payment link created" : "Payment recorded");
                setMode(null);
              }
            });
          }}
        >
          {mode === "link" && !razorpay && <Notice tone="error">Razorpay keys are not set. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to use payment links.</Notice>}
          <div className="flex gap-1 text-sm">
            {(["advance", "balance", "custom"] as const).map((p) => (
              <button key={p} type="button" onClick={() => pickPurpose(p)} className={`rounded-md px-2.5 py-1 capitalize ${purpose === p ? "bg-primary-soft font-medium text-primary" : "bg-surface-3"}`}>{p}</button>
            ))}
          </div>
          <label className="block text-sm">
            <span className="text-fg-muted">Amount ₹</span>
            <input type="number" min={1} required value={amount} onChange={(e) => setAmount(Number(e.target.value))} className={`${inputClass} mt-1`} />
          </label>
          {mode === "link" ? (
            <label className="block text-sm">
              <span className="text-fg-muted">Link valid for</span>
              <select name="days" defaultValue="7" className={`${inputClass} mt-1`}>{[3, 7, 14, 30].map((d) => <option key={d} value={d}>{d} days</option>)}</select>
            </label>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm"><span className="text-fg-muted">Method</span>
                <select name="method" className={`${inputClass} mt-1`}>
                  <option value="upi_direct">UPI (direct)</option><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option><option value="cheque">Cheque</option><option value="other">Other</option>
                </select>
              </label>
              <label className="text-sm"><span className="text-fg-muted">Date</span><input name="paid_on" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className={`${inputClass} mt-1`} /></label>
              <input name="note" maxLength={500} placeholder="Reference / note" className={`${inputClass} col-span-2`} aria-label="Note" />
            </div>
          )}
          <Button type="submit" pending={pending} disabled={(mode === "link" && !razorpay)}>{pending ? "Working…" : mode === "link" ? "Create Razorpay link" : "Record payment"}</Button>
        </form>
      )}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      {payments.length === 0 ? (
        <p className="text-sm text-fg-subtle">No payments yet.</p>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line">
          {payments.map((p) => (
            <li key={p.id} className="space-y-1.5 px-3 py-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium tabular-nums">{formatPaise(p.amount_paise)} <span className="font-normal capitalize text-fg-subtle">· {p.purpose}</span></span>
                <Badge tone={statusTone[p.status] ?? "neutral"} dot>{statusText[p.status] ?? p.status}</Badge>
              </div>
              <p className="text-xs text-fg-subtle">
                {p.receipt_no}
                {p.method ? ` · ${p.method.replace("_", " ")}` : ""}
                {p.paid_at ? ` · paid ${new Date(p.paid_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}` : ""}
                {p.refunded_paise ? ` · refunded ${formatPaise(p.refunded_paise)}` : ""}
                {p.note ? ` · ${p.note}` : ""}
              </p>
              <div className="flex flex-wrap gap-3 text-xs">
                {p.status === "created" && p.short_url && (
                  <>
                    <button type="button" onClick={() => navigator.clipboard.writeText(p.short_url!).then(() => toast("Link copied"), () => toast("Couldn't copy the link", { type: "error" }))} className="inline-flex items-center gap-1 text-kumkum hover:underline"><Copy className="size-3" /> Copy link</button>
                    <a href={wa(p.short_url, p.amount_paise)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-kumkum hover:underline"><MessageCircle className="size-3" /> WhatsApp</a>
                    <button type="button" disabled={pending} onClick={async () => {
                        if (!(await confirm({ title: "Cancel this payment link?", description: `The ${formatPaise(p.amount_paise)} link stops working for the customer. You can create a new one later.`, confirmLabel: "Cancel link", cancelLabel: "Keep link" }))) return;
                        start(async () => { const r = await cancelPaymentLinkAction(weddingId, p.id); if (r.error) setMsg({ tone: "error", text: r.error }); else { setMsg(null); toast("Payment link cancelled"); } });
                      }} className="text-danger hover:underline">Cancel link</button>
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
                      setRefundError(null);
                      setRefundFor(p);
                    }}
                    className="text-fg-subtle hover:underline"
                  >
                    Record refund
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={!!refundFor}
        onOpenChange={(o) => !o && setRefundFor(null)}
        title="Record a refund"
        description="Issue the refund in Razorpay or your bank first. This only records it here."
      >
        {refundFor && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const max = (refundFor.amount_paise - refundFor.refunded_paise) / 100;
              const v = Number(new FormData(e.currentTarget).get("amount"));
              if (!(v > 0) || v > max) return setRefundError(`Enter an amount between ₹1 and ₹${max.toLocaleString("en-IN")}.`);
              start(async () => {
                const r = await recordRefund(weddingId, refundFor.id, Math.round(v * 100));
                if (r.error) setRefundError(r.error);
                else {
                  setRefundFor(null);
                  toast("Refund recorded");
                }
              });
            }}
            className="space-y-4"
          >
            <label className="block">
              <span className={labelClass}>Amount ₹</span>
              <input
                name="amount"
                type="number"
                min={1}
                step="0.01"
                max={(refundFor.amount_paise - refundFor.refunded_paise) / 100}
                defaultValue={(refundFor.amount_paise - refundFor.refunded_paise) / 100}
                autoFocus
                required
                aria-invalid={!!refundError || undefined}
                className={`${inputClass} mt-1.5`}
              />
              <span className="mt-1 block text-xs text-fg-subtle">Up to {formatPaise(refundFor.amount_paise - refundFor.refunded_paise)} of the {formatPaise(refundFor.amount_paise)} payment ({refundFor.receipt_no}).</span>
            </label>
            {refundError && <Notice tone="error">{refundError}</Notice>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setRefundFor(null)}>Cancel</Button>
              <Button type="submit" pending={pending}>Record refund</Button>
            </div>
          </form>
        )}
      </Modal>
      <p className="text-xs text-fg-subtle">Online payments are marked received only when Razorpay confirms them to the server (signed webhook), never from the customer&apos;s browser.</p>
    </div>
  );
}
