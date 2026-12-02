"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { OPEN_EVENT } from "./intro";
import { Check, Music, Pause, Share2 } from "lucide-react";
import { submitRsvp } from "@/features/site/guest-actions";
import type { SiteStrings } from "../engine/strings";
import type { SiteLocale } from "../engine/types";

export function RsvpForm({ slug, events, t, initialStatus = "attending" }: { slug: string; events: { id: string; name: string }[]; t: SiteStrings; initialStatus?: "attending" | "declined" }) {
  const [status, setStatus] = useState<"attending" | "declined">(initialStatus);
  const [selected, setSelected] = useState<string[]>(events.map((e) => e.id));
  const [result, setResult] = useState<"ok" | "error" | "closed" | "rate" | null>(null);
  const [pending, start] = useTransition();

  if (result === "ok")
    return (
      <p role="status" className="w-surface w-radius mx-auto mt-10 flex max-w-sm items-center justify-center gap-2 border border-[var(--w-line)] p-6">
        <Check className="size-5 w-accent-text" aria-hidden /> {t.rsvpThanks}
      </p>
    );

  return (
    <form
      className="mx-auto mt-10 max-w-sm space-y-3 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await submitRsvp(slug, {
            name: fd.get("name"),
            phone: fd.get("phone") || undefined,
            guests: fd.get("guests"),
            status,
            eventIds: status === "attending" ? selected : [],
            message: fd.get("message") || undefined,
            website: fd.get("website") || undefined,
          });
          setResult(r.ok ? "ok" : r.error === "closed" ? "closed" : r.error === "rate_limited" ? "rate" : "error");
        });
      }}
    >
      <input name="name" required maxLength={120} className="w-input" placeholder={t.name} aria-label={t.name} autoComplete="name" />
      <input name="phone" type="tel" inputMode="tel" maxLength={30} className="w-input" placeholder={t.phone} aria-label={t.phone} autoComplete="tel" />
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.attending}>
        {(["attending", "declined"] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={status === s} onClick={() => setStatus(s)} className={`w-btn justify-center ${status === s ? "w-btn-solid" : ""}`}>
            {s === "attending" ? t.yes : t.no}
          </button>
        ))}
      </div>
      {status === "attending" && (
        <>
          <input name="guests" type="number" min={1} max={20} defaultValue={1} required className="w-input" aria-label={t.guests} placeholder={t.guests} />
          {events.length > 1 && (
            <fieldset className="space-y-2 pt-1">
              <legend className="w-label mb-2">{t.whichEvents}</legend>
              {events.map((e) => (
                <label key={e.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selected.includes(e.id)} onChange={(ev) => setSelected((s) => (ev.target.checked ? [...s, e.id] : s.filter((x) => x !== e.id)))} className="size-4 accent-[var(--w-accent)]" />
                  {e.name}
                </label>
              ))}
            </fieldset>
          )}
        </>
      )}
      {status === "declined" && <input type="hidden" name="guests" value="1" />}
      <textarea name="message" maxLength={1000} rows={3} className="w-input h-auto py-2" placeholder={t.message} aria-label={t.message} />
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" disabled={pending} className="w-btn w-btn-solid w-full justify-center disabled:opacity-60">
        {t.send}
      </button>
      {result && (
        <p role="alert" className="text-center text-sm w-accent-text">
          {result === "closed" ? t.rsvpClosed : result === "rate" ? t.tooMany : t.rsvpError}
        </p>
      )}
    </form>
  );
}

/** Floating controls: music (user-initiated only, never autoplay) and share. */
export function SiteControls({ music, shareUrl, shareText, t }: { music: string | null; shareUrl: string | null; shareText: string; t: SiteStrings }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  // Opening the invitation is a user gesture, so music may start then (never on page load).
  useEffect(() => {
    if (!music) return;
    const start = () => audio.current?.play().catch(() => {});
    window.addEventListener(OPEN_EVENT, start);
    return () => window.removeEventListener(OPEN_EVENT, start);
  }, [music]);

  const share = async () => {
    if (!shareUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareText, url: shareUrl });
        return;
      } catch {
        /* cancelled: fall through to WhatsApp */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, "_blank", "noopener");
    await navigator.clipboard?.writeText(shareUrl).then(() => setCopied(true)).catch(() => {});
  };

  if (!music && !shareUrl) return null;
  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col gap-2">
      {music && (
        <>
          <audio ref={audio} src={music} loop preload="none" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
          <button
            type="button"
            onClick={() => (playing ? audio.current?.pause() : audio.current?.play())}
            className="grid size-12 place-items-center rounded-full border border-[var(--w-line)] bg-[var(--w-surface)] w-accent-text shadow-lg"
            aria-label={playing ? t.pauseMusic : t.playMusic}
            aria-pressed={playing}
          >
            {playing ? <Pause className="size-5" /> : <Music className="size-5" />}
          </button>
        </>
      )}
      {shareUrl && (
        <button type="button" onClick={share} className="grid size-12 place-items-center rounded-full bg-[var(--w-accent)] text-[var(--w-bg)] shadow-lg" aria-label={copied ? t.copied : t.share}>
          <Share2 className="size-5" />
        </button>
      )}
    </div>
  );
}

export function LanguageBar({ languages, current, label }: { languages: SiteLocale[]; current: SiteLocale; label: string }) {
  if (languages.length < 2) return null;
  const names: Record<SiteLocale, string> = { en: "English", gu: "ગુજરાતી", hi: "हिंदी" };
  return (
    <nav aria-label={label} className="fixed top-3 right-3 z-30 flex gap-1 rounded-full border border-[var(--w-line)] bg-[var(--w-surface)]/90 p-1 text-xs backdrop-blur">
      {languages.map((l) => (
        <a key={l} href={`?lang=${l}`} lang={l} aria-current={l === current ? "true" : undefined} className={`rounded-full px-2.5 py-1 ${l === current ? "bg-[var(--w-accent)] text-[var(--w-bg)]" : ""}`}>
          {names[l]}
        </a>
      ))}
    </nav>
  );
}
