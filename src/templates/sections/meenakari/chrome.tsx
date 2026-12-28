"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, Minus, Music, Pause, Plus, Share2 } from "lucide-react";
import { submitRsvp } from "@/features/site/guest-actions";
import type { SiteStrings } from "../../engine/strings";
import type { SiteLocale } from "../../engine/types";
import { localDigits } from "../../kankotri/traditional/numerals";
import { useLightbox } from "../dsi/lightbox";
import { DsiToast, dsiToast } from "../dsi/toast";
import { OPEN_EVENT } from "../intro";
import { Frame, Pic } from "./parts";
import type { MeenakariCopy } from "./strings";

/**
 * Lets the pieces of one section rise into place when they come near, once. Everything is visible without it: only pieces that are still
 * below the screen are hidden first, so nothing flashes and nothing depends on this script. It also lets flames flicker only while seen.
 */
export function Reveal() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = anchor.current?.parentElement;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.closest("[data-motion=none]")) return;
    const near = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) { e.target.setAttribute("data-rise", "in"); near.unobserve(e.target); }
    }, { rootMargin: "0px 0px -9% 0px" });
    for (const el of root.querySelectorAll<HTMLElement>("[data-rise]")) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.dataset.rise = "wait";
      near.observe(el);
    }
    const seen = new IntersectionObserver((list) => { for (const e of list) e.target.toggleAttribute("data-seen", e.isIntersecting); });
    root.querySelectorAll("[data-flicker]").forEach((el) => seen.observe(el));
    return () => { near.disconnect(); seen.disconnect(); };
  }, []);
  return <span ref={anchor} hidden />;
}

/** Music and share as two gold coins at the lower right. */
export function Coins({ song, share, t }: { song: string | null; share: { url: string; text: string } | null; t: SiteStrings }) {
  const audio = useRef<HTMLAudioElement>(null);
  const resume = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [past, setPast] = useState(false);

  useEffect(() => {
    if (!song) return;
    // opening the invitation is a tap, so the song may start with it
    const start = () => { audio.current?.play().catch(() => {}); };
    const hidden = () => {
      const a = audio.current;
      if (!a) return;
      if (document.hidden) { resume.current = !a.paused; a.pause(); }
      else if (resume.current) { resume.current = false; a.play().catch(() => {}); }
    };
    window.addEventListener(OPEN_EVENT, start);
    document.addEventListener("visibilitychange", hidden);
    return () => { window.removeEventListener(OPEN_EVENT, start); document.removeEventListener("visibilitychange", hidden); };
  }, [song]);

  // the share coin waits until the guest has seen the first screen
  useEffect(() => {
    if (!share) return;
    const check = () => { if (window.scrollY > window.innerHeight * 0.6) { setPast(true); window.removeEventListener("scroll", check); } };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [share]);

  async function send() {
    if (!share) return;
    if (navigator.share) {
      try { await navigator.share({ title: share.text, url: share.url }); return; } catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${share.text} ${share.url}`)}`, "_blank", "noopener");
    navigator.clipboard?.writeText(share.url).then(() => dsiToast(t.copied)).catch(() => {});
  }

  return (
    <>
      {(song || share) && (
        <div className="mee-dock">
          {song && (
            <>
              <audio ref={audio} src={song} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
              <button type="button" className="mee-dock-coin" aria-label={playing ? t.pauseMusic : t.playMusic} aria-pressed={playing} onClick={() => { const a = audio.current; if (a) { if (a.paused) a.play().catch(() => {}); else a.pause(); } }}>
                <Pic name="coin-gold" />
                {playing ? <Pause aria-hidden /> : <Music aria-hidden />}
              </button>
            </>
          )}
          {share && past && (
            <button type="button" className="mee-dock-coin" aria-label={t.share} onClick={send}>
              <Pic name="coin-gold" />
              <Share2 aria-hidden />
            </button>
          )}
        </div>
      )}
      <DsiToast />
    </>
  );
}

const SPANS = [86_400_000, 3_600_000, 60_000, 1000];

/** Days, hours, minutes and seconds in four enamel drops. After the wedding the drops give way to one line. */
export function Drops({ target, labels, married, locale }: { target: string; labels: string[]; married: string; locale: SiteLocale }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const ms = new Date(target).getTime() - Date.now();
      setLeft(ms);
      if (ms > 0) id = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    id = window.setTimeout(tick, 0);
    return () => window.clearTimeout(id);
  }, [target]);

  if (left !== null && left <= 0) return <p className="mee-married">{married}</p>;
  return (
    <div className="mee-drops" role="timer" aria-label={left === null ? undefined : `${Math.floor(left / SPANS[0])} ${labels[0]}`}>
      <Pic name="swag" className="mee-swag" />
      {labels.map((label, i) => {
        const n = left === null ? null : Math.floor((i ? left % SPANS[i - 1] : left) / SPANS[i]);
        return (
          <div key={label} className="mee-drop" data-rise="" data-swing="" data-long={(n ?? 0) > 99 || undefined}>
            <Pic name={i % 3 ? "drop-1" : "drop-0"} />
            <span>
              <b>{n === null ? "\u00a0" : localDigits(i ? String(n).padStart(2, "0") : String(n), locale)}</b>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export type AlbumPhoto = { url: string; caption?: string; treatment: string };

/** One large frame, then two small ones, repeating. A tap opens the photo; swipe or arrow keys move on. */
export function Album({ photos, t }: { photos: AlbumPhoto[]; t: SiteStrings }) {
  const anchor = useRef<HTMLDivElement>(null);
  const tapped = useRef<HTMLButtonElement | null>(null);
  const box = useLightbox(photos.map((x) => ({ image: x.url, caption: x.caption })), { photo: t.gallery, close: t.closePhoto, prev: t.prevPhoto, next: t.nextPhoto }, anchor);
  const showing = Boolean(box.node);
  // closed again: back to the photo the guest came from, for people who use a keyboard or a screen reader
  useEffect(() => {
    if (showing) return;
    tapped.current?.focus({ preventScroll: true });
    tapped.current = null;
  }, [showing]);
  // sets of three; what is left over (one or two photos) hangs in large frames
  const sets: number[][] = [];
  for (let i = 0; i < photos.length; ) {
    const n = photos.length - i >= 3 ? 3 : 1;
    sets.push(Array.from({ length: n }, (_, k) => i + k));
    i += n;
  }
  const one = (i: number, kind: "large" | "small") => (
    <button key={i} type="button" className="mee-shot" aria-label={photos[i].caption || `${t.openPhoto} ${i + 1}`} onClick={(e) => { tapped.current = e.currentTarget; box.open(i); }} data-rise="">
      <Frame kind={kind} photo={photos[i].url} treatment={photos[i].treatment} sizes={kind === "large" ? "(max-width: 767px) 280px, 330px" : undefined} />
    </button>
  );
  return (
    <>
      <div ref={anchor} className="mee-album" data-photos={photos.length} data-columns={sets.length === 4 ? 2 : Math.min(3, sets.length)}>
        {sets.map((s) => (
          <div key={s[0]} className={s.length > 1 ? "mee-set" : "mee-set mee-set-one"}>
            {one(s[0], "large")}
            {s.length > 1 && <div className="mee-pair">{s.slice(1).map((i) => one(i, "small"))}</div>}
          </div>
        ))}
      </div>
      {box.node}
    </>
  );
}

type Result = "ok" | "closed" | "rate_limited" | "error" | "preview";

/** The reply form. It uses the site's existing reply action; without a published site it says so instead of sending. */
export function ReplyForm({ slug, events, deadline, locale, c, t }: { slug: string | null; events: { id: string; name: string }[]; deadline: string | null; locale: SiteLocale; c: MeenakariCopy; t: SiteStrings }) {
  const [coming, setComing] = useState(true);
  const [guests, setGuests] = useState(2);
  const [chosen, setChosen] = useState<string[]>(() => events.map((e) => e.id));
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!deadline || Date.now() <= new Date(`${deadline}T23:59:59+05:30`).getTime()) return;
    const id = window.setTimeout(() => setResult("closed"), 0);
    return () => window.clearTimeout(id);
  }, [deadline]);

  if (result === "ok")
    return (
      <p role="status" className="mee-note">
        <Check aria-hidden /> {coming ? t.rsvpThanks : c.thanksNo}
      </p>
    );
  if (result === "closed") return <p role="status" className="mee-note">{t.rsvpClosed}</p>;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!slug) { setResult("preview"); return; }
    const f = new FormData(e.currentTarget);
    setResult(null);
    start(async () => {
      try {
        const r = await submitRsvp(slug, {
          name: f.get("name"),
          phone: f.get("phone") || undefined,
          guests: coming ? guests : 1,
          status: coming ? "attending" : "declined",
          eventIds: coming ? chosen : [],
          message: f.get("message") || undefined,
          website: f.get("website") || undefined,
        });
        setResult(r.ok ? "ok" : r.error === "closed" || r.error === "rate_limited" ? r.error : "error");
      } catch {
        setResult("error");
      }
    });
  }

  return (
    <form className="mee-form" onSubmit={submit} data-rise="">
      <label>
        <span>{t.name}</span>
        <input name="name" required maxLength={120} autoComplete="name" placeholder={c.fullName} />
      </label>
      <fieldset>
        <legend>{t.attending}</legend>
        <div className="mee-chips" role="radiogroup" aria-label={t.attending}>
          {[true, false].map((v) => (
            <button key={String(v)} type="button" role="radio" aria-checked={coming === v} className="mee-chip" onClick={() => setComing(v)}>
              {v ? t.yes : t.no}
            </button>
          ))}
        </div>
      </fieldset>
      {coming && (
        <>
          <fieldset>
            <legend>{t.guests}</legend>
            <div className="mee-count">
              <button type="button" aria-label={c.fewer} disabled={guests <= 1} onClick={() => setGuests((g) => Math.max(1, g - 1))}><Minus aria-hidden /></button>
              <output aria-live="polite">{localDigits(String(guests), locale)}</output>
              <button type="button" aria-label={c.extra} disabled={guests >= 20} onClick={() => setGuests((g) => Math.min(20, g + 1))}><Plus aria-hidden /></button>
            </div>
          </fieldset>
          {events.length > 1 && (
            <fieldset>
              <legend>{t.whichEvents}</legend>
              <div className="mee-chips">
                {events.map((e) => (
                  <button key={e.id} type="button" className="mee-chip" aria-pressed={chosen.includes(e.id)} onClick={() => setChosen((l) => (l.includes(e.id) ? l.filter((x) => x !== e.id) : [...l, e.id]))}>
                    {e.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </>
      )}
      <label>
        <span>{t.phone}</span>
        <input name="phone" type="tel" inputMode="tel" maxLength={30} autoComplete="tel" />
      </label>
      <label>
        <span>{t.message}</span>
        <textarea name="message" maxLength={1000} rows={3} />
      </label>
      {/* Hidden from people, filled in by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden />
      <button type="submit" disabled={pending} className="mee-btn">{pending ? c.sending : c.send}</button>
      {result && <p role="alert" className="mee-alert">{result === "preview" ? t.rsvpPreview : result === "rate_limited" ? t.tooMany : t.rsvpError}</p>}
    </form>
  );
}
