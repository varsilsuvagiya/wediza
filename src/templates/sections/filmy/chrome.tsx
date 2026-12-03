"use client";

import { useEffect, useRef, useState } from "react";
import { OPEN_EVENT } from "../intro";
import { DsiToast, dsiToast } from "../dsi/toast";
import { sfx, stopTune, toggleTune } from "../dsi/audio";
import type { FilmyCopy } from "./strings";

type Props = {
  labels: Pick<FilmyCopy, "quickActions" | "dockRsvp" | "dockEvents" | "dockMusic" | "playMusic" | "share" | "linkCopied" | "audioUnsupported">;
  /** The opening is on: the dock and the scroll reveal wait for it to open. */
  gate: boolean;
  hasRsvp: boolean;
  hasEvents: boolean;
  /** The couple's own song, when they uploaded one; otherwise the built-in dhol beat plays. */
  song: string | null;
  shareTitle: string;
  shareUrl: string | null;
};

/**
 * Everything on the page that is not a section: the film grain, the floating dock (RSVP, Events, Music, Share), the toast, the scroll
 * reveal (which starts once the guest has opened the curtains), and the cards that react when they are 45% on screen: the "U" stamp slams
 * onto the certificate, the clapperboards clap, and the end title chimes. Ported from the original template script and kit.
 */
export function FilmyChrome({ labels, gate, hasRsvp, hasEvents, song, shareTitle, shareUrl }: Props) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [dockOn, setDockOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const broken = useRef(!song);
  const resume = useRef(false);

  const root = () => anchor.current?.closest<HTMLElement>("[data-template]") ?? null;

  // opening the curtains: the dock slides up and every .rv fades in once it reaches 14% visibility (the original finish())
  useEffect(() => {
    const el = root();
    if (!el) return;
    let io: IntersectionObserver | null = null;
    const enter = () => {
      setDockOn(true);
      const items = Array.from(el.querySelectorAll(".rv"));
      if (!("IntersectionObserver" in window)) { items.forEach((n) => n.classList.add("in")); return; }
      io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io?.unobserve(e.target); } }), { threshold: 0.14 });
      items.forEach((n) => io?.observe(n));
    };
    let t: number | undefined;
    if (!gate || document.documentElement.dataset.introSeen === "1") t = window.setTimeout(enter, 0);
    window.addEventListener(OPEN_EVENT, enter);
    return () => { window.removeEventListener(OPEN_EVENT, enter); if (t) window.clearTimeout(t); io?.disconnect(); };
  }, [gate]);

  // the stamp, the clapperboards and the end title react at 45% visible
  useEffect(() => {
    const el = root();
    if (!el || !("IntersectionObserver" in window)) return;
    const timers: number[] = [];
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
      if (e.target.id === "certCard") timers.push(window.setTimeout(() => sfx("stamp"), 300));
      if (e.target.id === "end") sfx("chime");
    }), { threshold: 0.45 });
    el.querySelectorAll("#certCard, #end, .scene").forEach((n) => io.observe(n));
    return () => { io.disconnect(); timers.forEach((x) => window.clearTimeout(x)); };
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
    const r = toggleTune("beat");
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

  return (
    <>
      <span ref={anchor} hidden />
      <div className="grain" aria-hidden="true" />
      <nav className={dockOn ? "kit-dock on" : "kit-dock"} aria-label={labels.quickActions}>
        {hasRsvp && <a className="pri" href="#boxoffice">{labels.dockRsvp}</a>}
        {hasEvents && <a href="#soundtrack">{labels.dockEvents}</a>}
        <button type="button" data-music className={playing ? "playing" : undefined} aria-label={labels.playMusic} aria-pressed={playing} onClick={toggleMusic}>
          <span className="kit-eq"><i /><i /><i /></span>
          {labels.dockMusic}
        </button>
        <button type="button" data-share aria-label={labels.share} onClick={share}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
          </svg>
        </button>
      </nav>
      <DsiToast />
    </>
  );
}
