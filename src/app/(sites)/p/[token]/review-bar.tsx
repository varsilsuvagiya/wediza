"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, FileDown, MessageSquare, X } from "lucide-react";
import { approvePreview, submitPreviewFeedback } from "@/features/previews/public-actions";
import type { SectionKey, SiteLocale } from "@/templates/engine/types";

const T = {
  en: {
    preview: "Preview", notPublished: "Not published yet: only you can see this link.", changes: "Request changes", approve: "Approve design", approved: "Approved", approvedBy: "Approved by",
    superseded: "A newer preview has been sent. Please use the latest link.", feedbackTitle: "What would you like to change?", feedbackHint: "Be as specific as you like: names, spellings, timings, colours, photos.",
    section: "Which part? (optional)", anywhere: "Anywhere / general", yourName: "Your name (optional)", send: "Send feedback", sent: "Thank you! We'll update the design and send a new preview.",
    approveTitle: "Approve this design", approveBody: "Please check names, dates, times and venues carefully. After approval we finalise and publish your invitation.",
    fullName: "Your full name", confirm: "I have checked everything and approve this design.", approveBtn: "Approve", thanks: "Thank you! Your approval has been recorded.",
    error: "Something went wrong. Please try again.", rate: "Too many attempts. Please wait a little.", pdf: "Kankotri PDF", history: "Your earlier notes", rounds: (n: number, of: number | null) => (of ? `Change round ${n} of ${of} included` : `${n} change round${n === 1 ? "" : "s"} so far`), close: "Close",
  },
  gu: {
    preview: "પ્રિવ્યૂ", notPublished: "હજી પ્રકાશિત નથી: આ લિંક ફક્ત આપ જોઈ શકો છો.", changes: "ફેરફાર જણાવો", approve: "ડિઝાઇન મંજૂર કરો", approved: "મંજૂર", approvedBy: "મંજૂર કરનાર",
    superseded: "નવું પ્રિવ્યૂ મોકલાયું છે. કૃપા કરી નવી લિંક વાપરો.", feedbackTitle: "શું બદલવું છે?", feedbackHint: "નામ, જોડણી, સમય, રંગ, ફોટા, જે પણ હોય તે વિગતે લખો.",
    section: "કયો ભાગ? (વૈકલ્પિક)", anywhere: "સામાન્ય", yourName: "આપનું નામ (વૈકલ્પિક)", send: "મોકલો", sent: "આભાર! અમે ડિઝાઇન સુધારીને નવું પ્રિવ્યૂ મોકલીશું.",
    approveTitle: "આ ડિઝાઇન મંજૂર કરો", approveBody: "કૃપા કરી નામ, તારીખ, સમય અને સ્થળ ધ્યાનથી તપાસો. મંજૂરી પછી અમે આમંત્રણ અંતિમ કરીને પ્રકાશિત કરીશું.",
    fullName: "આપનું પૂરું નામ", confirm: "મેં બધું તપાસ્યું છે અને આ ડિઝાઇન મંજૂર કરું છું.", approveBtn: "મંજૂર કરો", thanks: "આભાર! આપની મંજૂરી નોંધાઈ ગઈ છે.",
    error: "કંઈક ખોટું થયું. ફરી પ્રયાસ કરો.", rate: "ઘણા પ્રયાસ થયા. થોડી વાર રાહ જુઓ.", pdf: "કંકોત્રી PDF", history: "આપની અગાઉની નોંધો", rounds: (n: number, of: number | null) => (of ? `સુધારો ${n} / ${of}` : `${n} સુધારા`), close: "બંધ કરો",
  },
  hi: {
    preview: "प्रीव्यू", notPublished: "अभी प्रकाशित नहीं: यह लिंक केवल आप देख सकते हैं।", changes: "बदलाव बताएँ", approve: "डिज़ाइन मंज़ूर करें", approved: "मंज़ूर", approvedBy: "मंज़ूर करने वाले",
    superseded: "नया प्रीव्यू भेजा गया है। कृपया नया लिंक उपयोग करें।", feedbackTitle: "क्या बदलना है?", feedbackHint: "नाम, वर्तनी, समय, रंग, फ़ोटो, जो भी हो, विस्तार से लिखें।",
    section: "कौन सा भाग? (वैकल्पिक)", anywhere: "सामान्य", yourName: "आपका नाम (वैकल्पिक)", send: "भेजें", sent: "धन्यवाद! हम डिज़ाइन सुधारकर नया प्रीव्यू भेजेंगे।",
    approveTitle: "यह डिज़ाइन मंज़ूर करें", approveBody: "कृपया नाम, तारीख, समय और स्थल ध्यान से जाँचें। मंज़ूरी के बाद हम निमंत्रण अंतिम करके प्रकाशित करेंगे।",
    fullName: "आपका पूरा नाम", confirm: "मैंने सब जाँच लिया है और यह डिज़ाइन मंज़ूर करता/करती हूँ।", approveBtn: "मंज़ूर करें", thanks: "धन्यवाद! आपकी मंज़ूरी दर्ज हो गई है।",
    error: "कुछ गलत हो गया। फिर से प्रयास करें।", rate: "बहुत सारे प्रयास। थोड़ा रुकें।", pdf: "कंकोत्री PDF", history: "आपके पिछले नोट", rounds: (n: number, of: number | null) => (of ? `सुधार ${n} / ${of}` : `${n} सुधार`), close: "बंद करें",
  },
} as const;

const sections: { key: SectionKey; en: string }[] = [
  { key: "hero", en: "Opening / names" }, { key: "invitation", en: "Invitation wording" }, { key: "couple", en: "Bride & groom" },
  { key: "timeline", en: "Functions & timings" }, { key: "venue", en: "Venue" }, { key: "gallery", en: "Photos" }, { key: "family", en: "Families" }, { key: "contact", en: "Contacts" },
];

type Props = {
  token: string; number: number; status: "sent" | "changes_requested" | "approved" | "superseded"; message: string | null; approvedAt: string | null; approvedBy: string | null;
  /** Grand openings and births have no couple or two families to change. */
  noCouple?: boolean;
  feedback: { id: string; message: string; created_at: string }[]; hasPdf: boolean; languages: SiteLocale[]; locale: SiteLocale; revisionsIncluded: number | null; changeRounds: number;
};

export function ReviewBar(p: Props) {
  const t = T[p.locale];
  const router = useRouter();
  const [panel, setPanel] = useState<"changes" | "approve" | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const open = p.status === "sent" || p.status === "changes_requested";
  const names: Record<SiteLocale, string> = { en: "EN", gu: "ગુ", hi: "हि" };

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (r.ok) {
        setDone(success);
        setPanel(null);
        router.refresh();
      } else setError(r.error === "rate_limited" ? t.rate : t.error);
    });

  return (
    <>
      <div lang={p.locale} className="fixed inset-x-0 top-0 z-[60] flex h-14 items-center gap-2 border-b border-black/10 bg-white/95 px-3 font-sans text-[#1c1714] backdrop-blur sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {t.preview} {p.number}
            {p.status === "approved" && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">✓ {t.approved}</span>}
          </p>
          <p className="hidden truncate text-xs text-black/60 sm:block">{p.status === "superseded" ? t.superseded : t.notPublished}</p>
        </div>
        {p.languages.length > 1 && (
          <div className="flex gap-0.5 text-xs">
            {p.languages.map((l) => (
              <a key={l} href={`?lang=${l}`} lang={l} className={`rounded px-1.5 py-1 ${l === p.locale ? "bg-black text-white" : "text-black/60"}`}>
                {names[l]}
              </a>
            ))}
          </div>
        )}
        {p.hasPdf && (
          <a href={`/api/p/${p.token}/pdf`} className="hidden items-center gap-1 rounded-lg border border-black/10 px-2.5 py-1.5 text-xs sm:inline-flex" title={t.pdf}>
            <FileDown className="size-3.5" /> PDF
          </a>
        )}
        {open && (
          <>
            <button type="button" onClick={() => setPanel("changes")} aria-label={t.changes} className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3 py-1.5 text-sm">
              <MessageSquare className="size-4" /> <span className="hidden sm:inline">{t.changes}</span>
            </button>
            <button type="button" onClick={() => setPanel("approve")} aria-label={t.approve} className="inline-flex items-center gap-1.5 rounded-lg bg-[#1f7a4d] px-3 py-1.5 text-sm text-white">
              <Check className="size-4" /> <span className="hidden sm:inline">{t.approve}</span>
            </button>
          </>
        )}
      </div>

      {(done || (p.status === "approved" && p.approvedAt)) && !panel && (
        <div lang={p.locale} role="status" className="fixed inset-x-3 top-16 z-[60] mx-auto max-w-lg rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-lg">
          {done ?? `${t.approvedBy} ${p.approvedBy} · ${new Date(p.approvedAt!).toLocaleString(`${p.locale}-IN`, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}`}
        </div>
      )}
      {p.message && open && !done && !panel && (
        <div lang={p.locale} className="fixed inset-x-3 bottom-4 z-[60] mx-auto max-w-lg rounded-xl bg-white px-4 py-3 text-sm whitespace-pre-line shadow-lg ring-1 ring-black/5">
          {p.message}
        </div>
      )}

      {panel && (
        <div lang={p.locale} className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 sm:items-center" role="dialog" aria-modal="true">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 font-sans text-[#1c1714] sm:rounded-2xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">{panel === "changes" ? t.feedbackTitle : t.approveTitle}</h2>
              <button type="button" onClick={() => setPanel(null)} className="grid size-8 place-items-center rounded-lg hover:bg-black/5" aria-label={t.close}>
                <X className="size-4" />
              </button>
            </div>

            {panel === "changes" ? (
              <form
                className="mt-3 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  run(() => submitPreviewFeedback(p.token, { message: fd.get("message"), section: fd.get("section") || undefined, name: fd.get("name") || undefined }), t.sent);
                }}
              >
                <p className="text-sm text-black/60">{t.feedbackHint}</p>
                <p className="text-xs text-black/60">{t.rounds(p.changeRounds + (p.status === "sent" ? 1 : 0), p.revisionsIncluded)}</p>
                <select name="section" className="h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-sm" aria-label={t.section} defaultValue="">
                  <option value="">{t.anywhere}</option>
                  {sections.filter((s) => !p.noCouple || (s.key !== "couple" && s.key !== "family")).map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.en}
                    </option>
                  ))}
                </select>
                <textarea name="message" required maxLength={5000} rows={5} className="w-full rounded-lg border border-black/15 p-3 text-base" aria-label={t.feedbackTitle} />
                <input name="name" maxLength={120} placeholder={t.yourName} className="h-11 w-full rounded-lg border border-black/15 px-3 text-base" />
                {p.feedback.length > 0 && (
                  <details className="text-sm text-black/60">
                    <summary className="cursor-pointer">{t.history} ({p.feedback.length})</summary>
                    <ul className="mt-2 space-y-2">
                      {p.feedback.map((f) => (
                        <li key={f.id} className="rounded-lg bg-black/[0.03] p-2 whitespace-pre-line">{f.message}</li>
                      ))}
                    </ul>
                  </details>
                )}
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={pending} className="h-11 w-full rounded-lg bg-[#1c1714] text-sm font-medium text-white disabled:opacity-60">
                  {t.send}
                </button>
              </form>
            ) : (
              <form
                className="mt-3 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  run(() => approvePreview(p.token, { name: fd.get("name"), confirm }), t.thanks);
                }}
              >
                <p className="text-sm text-black/60">{t.approveBody}</p>
                <input name="name" required minLength={2} maxLength={120} placeholder={t.fullName} aria-label={t.fullName} className="h-11 w-full rounded-lg border border-black/15 px-3 text-base" autoComplete="name" />
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-0.5 size-4 accent-[#1f7a4d]" />
                  {t.confirm}
                </label>
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={pending || !confirm} className="h-11 w-full rounded-lg bg-[#1f7a4d] text-sm font-medium text-white disabled:opacity-50">
                  {t.approveBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
