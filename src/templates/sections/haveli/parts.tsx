"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { sfx } from "../dsi/audio";
import { DsiCountdown } from "../dsi/countdown";
import { useLightbox, type LightboxItem, type LightboxLabels } from "../dsi/lightbox";
import { ScratchDate } from "../dsi/scratch-date";
import { HAVELI_ART } from "./art";

/** Runs `fn` once, the first time `el` is at least `threshold` visible. */
function whenSeen(el: Element | null, fn: () => void, threshold: number): () => void {
  if (!el) return () => {};
  if (!("IntersectionObserver" in window)) { fn(); return () => {}; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold });
  io.observe(el);
  return () => io.disconnect();
}

/**
 * The page's own timings, ported from the original script: old photographs develop from sepia into colour as they come into
 * view, the pigeon crosses the date section, and night falls on the haveli before every lamp lights up.
 */
export function HaveliEffects() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>("[data-template]");
    if (!root) return;
    const timers: number[] = [];
    const stops: (() => void)[] = [];
    const items = Array.from(root.querySelectorAll(".couple-sec .ph, #people .fphoto, #story .np"));
    if (!("IntersectionObserver" in window)) items.forEach((e) => e.classList.add("dev"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { timers.push(window.setTimeout(() => e.target.classList.add("dev"), 500)); io.unobserve(e.target); }
      }), { threshold: 0.45 });
      items.forEach((e) => io.observe(e));
      stops.push(() => io.disconnect());
    }
    const count = root.querySelector(".count-sec");
    stops.push(whenSeen(count, () => count?.classList.add("fly"), 0.2));
    const finale = root.querySelector("#finale");
    stops.push(whenSeen(finale, () => { timers.push(window.setTimeout(() => finale?.classList.add("lit"), 700)); }, 0.35));
    return () => { timers.forEach((t) => window.clearTimeout(t)); stops.forEach((s) => s()); };
  }, []);
  return <span ref={anchor} hidden />;
}

/** The date under a sheet of old stamps on an airmail postcard; a postmark lands on it once the date is out. */
export function Postcard({ cover, hint, revealLabel, ariaLabel, date, time, city, postDate, target, labels }: {
  cover: string; hint: string; revealLabel: string; ariaLabel: string; date: string; time?: string; city: string; postDate: string; target: string;
  labels: { days: string; hours: string; minutes: string; seconds: string };
}) {
  const [marked, setMarked] = useState(false);
  return (
    <ScratchDate
      material="stamps"
      cover={cover}
      hint={hint}
      revealLabel={revealLabel}
      ariaLabel={ariaLabel}
      date={date}
      time={time}
      onOpen={(quiet) => { setMarked(true); if (!quiet) sfx("stamp"); }}
      frame={(card: ReactNode) => (
        <div className={marked ? "hg-post marked" : "hg-post"}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img className="pf" src={`${HAVELI_ART}/scratch-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
          {card}
          <div className="pmark" aria-hidden="true">
            <b>{city}</b>
            <span>{postDate}</span>
          </div>
        </div>
      )}
    >
      <DsiCountdown className="count sd-count" target={target} labels={labels} />
    </ScratchDate>
  );
}

/**
 * A reel of film that winds past on its own; the frame in the middle develops into colour. Touching it holds the reel
 * for a few seconds; tapping a frame opens the viewer.
 */
export function Reel({ items, labels, ariaLabel }: { items: LightboxItem[]; labels: LightboxLabels; ariaLabel: string }) {
  const film = useRef<HTMLDivElement>(null);
  const viewer = useLightbox(items, labels, film);
  const sets: LightboxItem[][] = [];
  for (let i = 0; i < items.length; i += 3) sets.push(items.slice(i, i + 3));
  const strips = (copy: number) =>
    sets.map((set, k) => (
      <div className="strip" key={`${copy}-${k}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="fs" src={`${HAVELI_ART}/film-strip.webp`} alt="" aria-hidden="true" loading="lazy" />
        {set.map((g, j) => (
          <button type="button" className={`fr f${j}`} data-i={k * 3 + j} aria-label={g.caption || `${labels.photo} ${k * 3 + j + 1}`} key={j}>
            {/* eslint-disable-next-line @next/next/no-img-element -- film frame */}
            <img src={g.image} alt={g.caption ?? ""} loading="lazy" />
          </button>
        ))}
      </div>
    ));

  useEffect(() => {
    const el = film.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = Array.from(el.querySelectorAll<HTMLElement>(".fr"));
    const track = el.querySelector<HTMLElement>(".track");
    const section = el.closest("section");
    let hold = 0, raf = 0;
    const hot = () => {
      const r = el.getBoundingClientRect(), c = r.left + r.width / 2, w = r.width * 0.2;
      frames.forEach((f) => { const b = f.getBoundingClientRect(); f.classList.toggle("live", Math.abs(b.left + b.width / 2 - c) < w); });
    };
    const roll = () => {
      raf = requestAnimationFrame(roll);
      if (!hold && !still) el.scrollLeft += 0.6;
      const half = track ? track.scrollWidth / 2 : 0;
      if (half && el.scrollLeft >= half) el.scrollLeft -= half;
      hot();
    };
    const touch = () => { hold = Date.now(); };
    const ac = new AbortController();
    (["pointerdown", "touchstart", "wheel", "focusin"] as const).forEach((t) => el.addEventListener(t, touch, { passive: true, signal: ac.signal }));
    el.addEventListener("mouseenter", () => { hold = Date.now() + 60000; }, { signal: ac.signal });
    el.addEventListener("mouseleave", () => { hold = Date.now(); }, { signal: ac.signal });
    const release = window.setInterval(() => { if (hold && Date.now() - hold > 3500) hold = 0; }, 500);
    const stop = whenSeen(section, () => { section?.classList.add("snap"); if (!raf) roll(); }, 0.15);
    return () => { ac.abort(); window.clearInterval(release); cancelAnimationFrame(raf); stop(); };
  }, [items]);

  return (
    <>
      <div className="reel rv">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="spool l" src={`${HAVELI_ART}/film-reel.webp`} alt="" aria-hidden="true" loading="lazy" />
        <div className="film" id="film" tabIndex={0} aria-label={ariaLabel} ref={film} onClick={(e) => {
          const f = (e.target as HTMLElement).closest<HTMLElement>(".fr");
          if (f) viewer.open(Number(f.dataset.i));
        }}>
          <div className="track">
            {strips(0)}
            {strips(1)}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="spool r" src={`${HAVELI_ART}/film-reel.webp`} alt="" aria-hidden="true" loading="lazy" />
      </div>
      <i className="flash" aria-hidden="true" />
      {viewer.node}
    </>
  );
}

/** The reply goes out as a telegram: it scrolls into view and is tapped out letter by letter on a brass key. */
export function Telegram({ label, yes, yesMany, no, event }: { label: string; yes: string; yesMany: string; no: string; event: string }) {
  const box = useRef<HTMLDivElement>(null);
  const msg = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    let timer = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ name: string; yes: boolean; guests: number }>).detail;
      const tg = box.current, m = msg.current;
      if (!tg || !m) return;
      const name = String(d.name || "").toUpperCase();
      const g = Math.max(1, d.guests || 1);
      const text = (d.yes ? (g > 1 ? yesMany : yes) : no).replace("{NAME}", name).replace("{n}", String(g));
      let i = 0;
      window.clearInterval(timer);
      m.textContent = "";
      tg.classList.remove("sent");
      tg.classList.add("sending");
      try { tg.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* old browser */ }
      timer = window.setInterval(() => {
        m.textContent = text.slice(0, ++i);
        if (text[i - 1] !== " ") {
          tg.classList.remove("tap");
          void tg.offsetWidth;
          tg.classList.add("tap");
          if (i % 2) sfx("morse", 760, i % 3 ? 0.05 : 0.12);
        }
        if (i >= text.length) { window.clearInterval(timer); tg.classList.remove("sending"); tg.classList.add("sent"); }
      }, still ? 5 : 70);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearInterval(timer); };
  }, [event, yes, yesMany, no]);
  return (
    <div className="tgram rv" aria-hidden="true" ref={box}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="tb" src={`${HAVELI_ART}/telegram.webp`} alt="" aria-hidden="true" loading="lazy" />
      <small>{label}</small>
      <p className="msg" ref={msg} />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="key" src={`${HAVELI_ART}/telegraph-key.webp`} alt="" aria-hidden="true" loading="lazy" />
    </div>
  );
}
