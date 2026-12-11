import type { Metadata } from "next";
import { LotusMark } from "@/components/brand/lotus-mark";

export const metadata: Metadata = { title: "Thank you · Wediza", robots: { index: false, follow: false } };

/**
 * Razorpay redirects here after payment. Query parameters are NOT trusted: payment status is set only
 * by the signed webhook, so this page just thanks the customer.
 */
export default function PayThanks() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f8f3ea] px-6 text-center text-[#1c1714]">
      <div className="max-w-sm">
        <p className="flex items-center justify-center gap-2 text-2xl" style={{ fontFamily: "var(--wf-cormorant), Georgia, serif" }}><LotusMark className="size-[1.15em] text-[#9b2a26]" />Wediza</p>
        <h1 className="mt-8 text-2xl font-medium">Thank you!</h1>
        <p className="mt-3 text-black/60">If your payment went through, we&apos;ll confirm it on WhatsApp shortly. You can close this page.</p>
        <p lang="gu" className="mt-6 text-sm text-black/65">આભાર! ચુકવણી થઈ હશે તો અમે WhatsApp પર જાણ કરીશું.</p>
        <p lang="hi" className="mt-1 text-sm text-black/65">धन्यवाद! भुगतान होने पर हम WhatsApp पर सूचित करेंगे।</p>
      </div>
    </main>
  );
}
