"use client";

import { useEffect, useRef, useState } from "react";
import { OPEN_EVENT } from "../../intro";
import { DsiToast, dsiToast } from "../toast";
import { stopTune, toggleTune } from "../audio";
import type { CultureUi } from "./ui";

type Props = {
  ui: CultureUi;
  /** The opening is on: the hero animates in and the dock slides up after it opens. */
  gate: boolean;
  hasRsvp: boolean;
  hasEvents: boolean;
  /** The couple's own song, when they uploaded one; otherwise the template's built-in tune plays. */
  song: string | null;
  preset: string;
  shareTitle: string;
  shareUrl: string | null;
};

/**
 * Everything on a culture page that is not a section: the floating dock (RSVP, Events, Music, Share), the toast, the
 * scroll reveal, and what happens after the opening (hero entrance, dock slides up, music starts on the guest's tap).
 * Ported from the original wed.js `Wed.gate` / `Wed.page` and kit.js.
 */
export function CultureChrome({ ui, gate, hasRsvp, hasEvents, song, preset, shareTitle, shareUrl }: Props) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [dockOn, setDockOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const broken = useRef(!song);
  const resume = useRef(false);
  const musicBtn = useRef<HTMLButtonElement>(null);

  const root = () => anchor.current?.closest<HTMLElement>("[data-template]") ?? null;

  // the opening: after the guest enters, the hero rises in, the dock slides up and the music starts (their own tap allows it)
  useEffect(() => {
    const el = root();
    if (!el) return;
    const timers: number[] = [];
    const enter = (instant: boolean) => {
      el.classList.add("entered");
      if (!instant) {
        el.classList.add("intro");
        timers.push(window.setTimeout(() => { if (!musicBtn.current?.classList.contains("playing")) musicBtn.current?.click(); }, 500));
      }
      timers.push(window.setTimeout(() => setDockOn(true), instant ? 0 : 900));
    };
    const onOpen = () => enter(false);
    if (!gate || document.documentElement.dataset.introSeen === "1") enter(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => { window.removeEventListener(OPEN_EVENT, onOpen); timers.forEach((t) => window.clearTimeout(t)); };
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
    const r = toggleTune(preset);
    if (r === null) dsiToast(ui.audioUnsupported);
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
      try { await navigator.clipboard.writeText(url); dsiToast(ui.linkCopied); } catch { dsiToast(url); }
    } else dsiToast(url);
  }

  return (
    <>
      <span ref={anchor} hidden />
      <nav className={dockOn ? "kit-dock on" : "kit-dock"} aria-label={ui.quickActions}>
        {hasRsvp && <a className="pri" href="#rsvp">{ui.dockRsvp}</a>}
        {hasEvents && <a href="#events">{ui.dockEvents}</a>}
        <button type="button" ref={musicBtn} data-music className={playing ? "playing" : undefined} aria-label={ui.playMusic} aria-pressed={playing} onClick={toggleMusic}>
          <span className="kit-eq"><i /><i /><i /></span>
          {ui.dockMusic}
        </button>
        <button type="button" data-share aria-label={ui.share} onClick={share}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
          </svg>
        </button>
      </nav>
      <DsiToast />
    </>
  );
}
