"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { sfx } from "../dsi/audio";
import { DsiCountdown } from "../dsi/countdown";
import { useLightbox, type LightboxItem, type LightboxLabels } from "../dsi/lightbox";
import { ScratchDate } from "../dsi/scratch-date";
import { VELVET_ART as ART } from "./art";

type Spark = { x: number; y: number; vx: number; vy: number; s: number; a: number; r: number };

/**
 * The page's own behaviours, ported from the original script. The gold foil catches the light: `--tx` / `--ty` on the template's
 * root follow the finger or mouse, tilt with the phone, and drift on their own when nothing moves. Gold sparks follow the pointer
 * once the guest is in.
 */
export function VelvetEffects() {
  const anchor = useRef<HTMLSpanElement>(null);
  const trail = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>("[data-template]");
    if (!root) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ac = new AbortController();
    const { signal } = ac;
    let last = 0, timer = 0, raf = 0, trailRaf = 0;
    const t0 = performance.now();
    const set = (x: number, y: number) => { root.style.setProperty("--tx", x.toFixed(3)); root.style.setProperty("--ty", y.toFixed(3)); };
    set(0.5, 0.5);
    window.addEventListener("pointermove", (e) => { last = performance.now(); set(e.clientX / window.innerWidth, e.clientY / window.innerHeight); }, { passive: true, signal });
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      last = performance.now();
      set(Math.max(0, Math.min(1, 0.5 + e.gamma / 60)), Math.max(0, Math.min(1, 0.5 + ((e.beta ?? 40) - 40) / 80)));
    }, { passive: true, signal });
    if (!still) {
      const idle = (t: number) => {
        if (t - last > 2500) { const k = (t - t0) / 4200; set(0.5 + Math.sin(k) * 0.42, 0.5 + Math.cos(k * 0.7) * 0.3); }
        timer = window.setTimeout(() => { raf = requestAnimationFrame(idle); }, 60);
      };
      idle(t0);
    }

    // gold sparks follow the pointer
    const cv = trail.current;
    const c = cv && !still ? cv.getContext("2d") : null;
    if (cv && c) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pts: Spark[] = [];
      let lastSpark = 0;
      const size = () => { cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr; };
      size();
      const step = () => {
        trailRaf = 0;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = pts.length - 1; i >= 0; i--) {
          const p = pts[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.a -= 0.022;
          if (p.a <= 0) { pts.splice(i, 1); continue; }
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.r);
          c.fillStyle = `rgba(232,203,128,${p.a})`;
          c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7);
          c.restore();
          p.r += 0.15;
        }
        if (pts.length) trailRaf = requestAnimationFrame(step);
      };
      window.addEventListener("resize", size, { passive: true, signal });
      window.addEventListener("pointermove", (e) => {
        const now = performance.now();
        if (now - lastSpark < 34 || !root.classList.contains("entered")) return;
        lastSpark = now;
        pts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.8, vy: -Math.random() * 0.5, s: 2 + Math.random() * 3, a: 0.9, r: Math.random() * 6 });
        if (pts.length > 60) pts.splice(0, pts.length - 60);
        if (!trailRaf) trailRaf = requestAnimationFrame(step);
      }, { passive: true, signal });
    }

    return () => {
      ac.abort();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(trailRaf);
      root.style.removeProperty("--tx");
      root.style.removeProperty("--ty");
    };
  }, []);

  return (
    <>
      <span ref={anchor} hidden />
      <canvas className="vb-trail" ref={trail} aria-hidden="true" />
    </>
  );
}

/**
 * The date under emerald gift wrap, in a gilded frame under a gold wax seal; once it is unwrapped the seal cracks (with a stamp
 * sound) and the countdown appears.
 */
export function GiftSlab({ hint, revealLabel, ariaLabel, day, date, time, target, labels }: {
  hint: string; revealLabel: string; ariaLabel: string; day?: string; date: string; time?: string; target: string;
  labels: { days: string; hours: string; minutes: string; seconds: string };
}) {
  const [cracked, setCracked] = useState(false);
  return (
    <ScratchDate
      material="giftwrap"
      cover={`${ART}/scratch-cover.webp`}
      hint={hint}
      revealLabel={revealLabel}
      ariaLabel={ariaLabel}
      day={day}
      date={date}
      time={time}
      onOpen={(quiet) => { setCracked(true); if (!quiet) sfx("stamp"); }}
      frame={(card: ReactNode) => (
        <div className={cracked ? "vb-sdf cracked" : "vb-sdf"}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img className="sf" src={`${ART}/date-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
          {card}
          <div className="seal">
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img className="s1" src={`${ART}/seal.webp`} alt="" aria-hidden="true" loading="lazy" />
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img className="s2" src={`${ART}/seal-broken.webp`} alt="" aria-hidden="true" loading="lazy" />
          </div>
        </div>
      )}
    >
      <DsiCountdown className="count sd-count" target={target} labels={labels} />
    </ScratchDate>
  );
}

/** A pocket watch that swings under the countdown and ticks in real time. */
export function Watch() {
  const dial = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60, dl = dial.current;
      if (dl) {
        dl.style.setProperty("--h", `${h * 30}deg`);
        dl.style.setProperty("--m", `${m * 6}deg`);
        dl.style.setProperty("--s", `${s * 6}deg`);
      }
      timer = window.setTimeout(tick, 1000);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="watch" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="wi" src={`${ART}/watch.webp`} alt="" aria-hidden="true" loading="lazy" />
      <div className="dial" ref={dial}>
        <i className="hh" />
        <i className="mm" />
        <i className="ss" />
        <b />
      </div>
    </div>
  );
}

/** Framed photos laid one by one into a velvet tray; tapping one opens the photo viewer. */
export function Tray({ items, labels }: { items: LightboxItem[]; labels: LightboxLabels }) {
  const box = useRef<HTMLDivElement>(null);
  const viewer = useLightbox(items, labels, box);

  useEffect(() => {
    const frames = Array.from(box.current?.querySelectorAll(".vph") ?? []);
    if (!("IntersectionObserver" in window)) { frames.forEach((f) => f.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.14 });
    frames.forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, [items]);

  return (
    <>
      <div className="vgal" id="vgal" ref={box}>
        {items.map((g, n) => (
          <figure
            className="vph"
            data-i={n}
            style={{ "--rot": `${(n % 2 ? 1 : -1) * (1.2 + (n % 3) * 0.9)}deg`, "--d": `${(n % 3) * 0.14}s` } as CSSProperties}
            role="button"
            tabIndex={0}
            aria-label={g.caption || `${labels.photo} ${n + 1}`}
            onClick={() => viewer.open(n)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); viewer.open(n); } }}
            key={n}
          >
            <div className="vw">
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
              <img className="photo" src={g.image} alt={g.caption ?? ""} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
              <img className="frame" src={`${ART}/gallery-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
            </div>
            {g.caption && <figcaption>{g.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {viewer.node}
    </>
  );
}

/**
 * The reply card on the table: once the guest's reply is sent their name is written in with a fountain pen (`signed`), and 1.9
 * seconds later the card is sealed with gold wax (`sealed`, with a stamp sound).
 */
export function Reply({ event, kicker }: { event: string; kicker: string }) {
  const card = useRef<HTMLDivElement>(null);
  const sig = useRef<HTMLElement>(null);
  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => {
      const r = card.current, s = sig.current;
      const name = String((e as CustomEvent<{ name: string }>).detail?.name ?? "").trim();
      if (!r || !s || !name) return;
      s.textContent = name;
      r.classList.remove("signed", "sealed");
      void r.offsetWidth; // restart the writing if the guest replies again
      r.classList.add("signed");
      try { r.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* old browser */ }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { r.classList.add("sealed"); sfx("stamp"); }, 1900);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearTimeout(timer); };
  }, [event]);
  return (
    <div className="reply rv" aria-hidden="true" ref={card}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="rc" src={`${ART}/reply-card.webp`} alt="" aria-hidden="true" loading="lazy" />
      <small>{kicker}</small>
      <b className="sig" ref={sig}>
        {" "}
      </b>
      <i className="rule" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="rpen" src={`${ART}/pen.webp`} alt="" aria-hidden="true" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="rseal" src={`${ART}/seal.webp`} alt="" aria-hidden="true" loading="lazy" />
    </div>
  );
}
