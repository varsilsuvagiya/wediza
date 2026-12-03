"use client";

import { useEffect, useRef, useState } from "react";
import { OPEN_EVENT } from "../intro";
import { DsiToast, dsiToast } from "../dsi/toast";
import { stopTune, toggleTune } from "../dsi/audio";
import { looks, type Look } from "../../engine/types";
import { lookNames, plateUrl } from "./plates";

type Labels = {
  dockRsvp: string;
  dockEvents: string;
  dockMusic: string;
  quickActions: string;
  playMusic: string;
  share: string;
  linkCopied: string;
  audioUnsupported: string;
  styleSuffix: string;
  tryStyle: string;
};

type Props = {
  labels: Labels;
  /** The template's opening is on: the dock and the zoom-out wait for it to open. */
  gate: boolean;
  hasRsvp: boolean;
  hasEvents: boolean;
  /** The couple's own song, when they uploaded one; otherwise the built-in tune plays. */
  song: string | null;
  shareTitle: string;
  shareUrl: string | null;
  look: Look;
  /** Public demo: show the style bar. */
  demo: boolean;
};

/**
 * Everything on the page that is not a section: the floating dock (RSVP, Events, Music, Share), the toast, the style bar of
 * the demo, the scroll reveal, and the "entered" state that follows the opening. Ported from the original template script.
 */
export function PalaceChrome({ labels, gate, hasRsvp, hasEvents, song, shareTitle, shareUrl, look: initialLook, demo }: Props) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [look, setLook] = useState<Look>(initialLook);
  const audio = useRef<HTMLAudioElement | null>(null);
  const broken = useRef(!song);
  const resume = useRef(false);

  const root = () => anchor.current?.closest<HTMLElement>("[data-template]") ?? null;

  // entering: the zoom-out of the hero and the dock follow the opening (300ms after the tap, as in the original)
  useEffect(() => {
    const el = root();
    if (!el) return;
    let t: number | undefined;
    const enter = () => { t = window.setTimeout(() => el.classList.add("entered"), 300); };
    if (!gate || document.documentElement.dataset.introSeen === "1") el.classList.add("entered");
    window.addEventListener(OPEN_EVENT, enter);
    return () => { window.removeEventListener(OPEN_EVENT, enter); if (t) window.clearTimeout(t); };
  }, [gate]);

  // scroll reveal: every .rv fades in once, as it reaches 14% visibility
  useEffect(() => {
    const el = root();
    if (!el) return;
    const items = Array.from(el.querySelectorAll(".rv"));
    if (!("IntersectionObserver" in window)) { items.forEach((n) => n.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.14 });
    items.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  useEffect(() => () => { stopTune(); audio.current?.pause(); }, []);

  // a song pauses while the guest is in another app or tab, and carries on when they come back
  useEffect(() => {
    const onVisible = () => {
      const a = audio.current;
      if (!a) return;
      if (document.hidden) { resume.current = !a.paused; if (resume.current) a.pause(); }
      else if (resume.current) { resume.current = false; a.play().catch(() => setPlaying(false)); }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  function tune() {
    const r = toggleTune("drone");
    if (r === null) dsiToast(labels.audioUnsupported);
    else setPlaying(r);
  }
  function fail() {
    if (broken.current) return;
    broken.current = true;
    resume.current = false;
    audio.current?.pause();
    audio.current = null;
    setPlaying(false);
    tune();
  }
  function toggleMusic() {
    if (broken.current || !song) { tune(); return; }
    if (!audio.current) {
      const a = new Audio(song);
      a.loop = true;
      a.volume = 0.85;
      a.addEventListener("error", fail);
      audio.current = a;
    }
    const a = audio.current;
    if (!a.paused) { a.pause(); setPlaying(false); return; }
    setPlaying(true);
    a.play().catch((e: unknown) => {
      const n = (e as { name?: string })?.name;
      if (n === "AbortError") return;
      if (n === "NotAllowedError") setPlaying(false);
      else fail();
    });
  }

  async function share() {
    const url = shareUrl ?? location.origin + location.pathname;
    if (navigator.share) { navigator.share({ title: shareTitle, url }).catch(() => {}); return; }
    if (navigator.clipboard) {
      try { await navigator.clipboard.writeText(url); dsiToast(labels.linkCopied); } catch { dsiToast(url); }
    } else dsiToast(url);
  }

  function pickLook(next: Look) {
    setLook(next);
    const el = root();
    if (!el) return;
    el.dataset.look = next;
    el.querySelectorAll<HTMLImageElement>("img[data-plate]:not([data-custom])").forEach((img) => {
      img.src = plateUrl(next, Number(img.dataset.plate) as 0 | 1 | 2);
    });
    dsiToast(labels.styleSuffix.replace("{name}", lookNames[next]));
  }

  return (
    <>
      <span ref={anchor} hidden />
      {demo && (
        <div className="topbar">
          <span />
          <div className="styles" role="tablist" aria-label={labels.tryStyle}>
            {looks.map((l) => (
              <button key={l} type="button" role="tab" aria-selected={look === l} className={look === l ? "on" : undefined} onClick={() => pickLook(l)}>
                {lookNames[l]}
              </button>
            ))}
          </div>
        </div>
      )}
      <nav className="dock" aria-label={labels.quickActions}>
        {hasRsvp && <a className="rs" href="#rsvp">{labels.dockRsvp}</a>}
        {hasEvents && <a href="#events">{labels.dockEvents}</a>}
        <button type="button" id="music" className={playing ? "playing" : undefined} aria-label={labels.playMusic} aria-pressed={playing} onClick={toggleMusic}>
          <span className="eqi"><i /><i /><i /></span>
          {labels.dockMusic}
        </button>
        <button type="button" id="share" aria-label={labels.share} onClick={share}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
          </svg>
        </button>
      </nav>
      <DsiToast />
    </>
  );
}
