"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { sfx } from "../dsi/audio";
import { DsiCountdown } from "../dsi/countdown";
import { useLightbox, type LightboxItem, type LightboxLabels } from "../dsi/lightbox";
import { ScratchDate } from "../dsi/scratch-date";
import { JANNAT_ART as ART } from "./art";

/** Runs `fn` once, the first time `el` is at least `threshold` visible. */
function whenSeen(el: Element | null, fn: () => void, threshold: number): () => void {
  if (!el) return () => {};
  if (!("IntersectionObserver" in window)) { fn(); return () => {}; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold });
  io.observe(el);
  return () => io.disconnect();
}

const TRAIL_COLORS = ["181,18,46", "215,38,61", "244,166,184", "248,201,212", "201,164,92"];

type Petal = { x: number; y: number; vx: number; vy: number; r: number; a: number; rot: number; vr: number; c: string };

/**
 * The page's own behaviours, ported from the original script: tiny rose petals follow the finger or mouse once the guest is in,
 * the gallery frames fade in as they are scrolled to, and the night garden lights up when the closing comes into view.
 */
export function JannatEffects() {
  const anchor = useRef<HTMLSpanElement>(null);
  const trail = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>("[data-template]");
    if (!root) return;
    const stops: (() => void)[] = [];

    // the gallery frames come in as they are scrolled to (the original's late-built pieces)
    const frames = Array.from(root.querySelectorAll(".jhar"));
    if (!("IntersectionObserver" in window)) frames.forEach((f) => f.classList.add("in"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.14 });
      frames.forEach((f) => io.observe(f));
      stops.push(() => io.disconnect());
    }

    // night falls on the garden and the lanterns come on one by one
    const finale = root.querySelector("#finale");
    stops.push(whenSeen(finale, () => finale?.classList.add("lit"), 0.35));

    // petals follow the pointer
    const cv = trail.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = cv && !still ? cv.getContext("2d") : null;
    if (cv && c) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pts: Petal[] = [];
      let raf = 0, last = 0;
      const size = () => { cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr; };
      size();
      const step = () => {
        raf = 0;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = pts.length - 1; i >= 0; i--) {
          const p = pts[i];
          p.x += p.vx + Math.sin(p.a * 9) * 0.3; p.y += p.vy; p.vy += 0.025; p.a -= 0.016; p.rot += p.vr;
          if (p.a <= 0) { pts.splice(i, 1); continue; }
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.fillStyle = `rgba(${p.c},${Math.min(1, p.a)})`;
          c.beginPath();
          c.ellipse(0, 0, p.r * 1.7, p.r, 0, 0, 6.283);
          c.fill();
          c.restore();
        }
        if (pts.length) raf = requestAnimationFrame(step);
      };
      const move = (e: PointerEvent) => {
        const now = performance.now();
        if (now - last < 40 || !root.classList.contains("entered")) return;
        last = now;
        pts.push({ x: e.clientX + (Math.random() - 0.5) * 10, y: e.clientY + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 0.9, vy: -Math.random() * 0.6, r: 2.2 + Math.random() * 2, a: 0.9, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.12, c: TRAIL_COLORS[(Math.random() * TRAIL_COLORS.length) | 0] });
        if (pts.length > 60) pts.splice(0, pts.length - 60);
        if (!raf) raf = requestAnimationFrame(step);
      };
      window.addEventListener("resize", size, { passive: true });
      window.addEventListener("pointermove", move, { passive: true });
      stops.push(() => { window.removeEventListener("resize", size); window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); });
    }
    return () => stops.forEach((s) => s());
  }, []);

  return (
    <>
      <span ref={anchor} hidden />
      <canvas className="jb-trail" ref={trail} aria-hidden="true" />
    </>
  );
}

/** Fireflies of golden light floating up over the water of the night garden. */
export function Fireflies() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    type Fly = { x: number; y: number; vy: number; r: number; ph: number };
    let w = 0, h = 0, pts: Fly[] = [], vis = false, raf = 0;
    const seed = (any: boolean): Fly => ({ x: Math.random() * w, y: any ? h * (0.35 + Math.random() * 0.65) : h + 10, vy: 0.12 + Math.random() * 0.35, r: 1 + Math.random() * 2, ph: Math.random() * 6 });
    const size = () => {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      pts = [];
      for (let i = 0; i < 40; i++) pts.push(seed(true));
    };
    const step = (t: number) => {
      raf = 0;
      if (!vis) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      pts.forEach((p, i) => {
        p.y -= p.vy; p.x += Math.sin(t / 1300 + p.ph) * 0.3;
        if (p.y < h * 0.2) pts[i] = seed(false);
        const a = Math.min(1, (p.y - h * 0.2) / (h * 0.3)) * (0.45 + 0.55 * Math.sin(t / 450 + p.ph));
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(255,222,150,${Math.max(0, a)})`);
        g.addColorStop(1, "rgba(255,200,110,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(p.x, p.y, p.r * 4, 0, 6.283);
        c.fill();
      });
      raf = requestAnimationFrame(step);
    };
    size();
    window.addEventListener("resize", size, { passive: true });
    const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(step); });
    io.observe(cv);
    return () => { window.removeEventListener("resize", size); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <canvas className="jb-glow" ref={ref} aria-hidden="true" />;
}

/** The date hides under rose petals on a marble slab set in its inlaid frame; the countdown appears once it is out. */
export function PetalSlab({ hint, revealLabel, ariaLabel, day, date, time, target, labels }: {
  hint: string; revealLabel: string; ariaLabel: string; day?: string; date: string; time?: string; target: string;
  labels: { days: string; hours: string; minutes: string; seconds: string };
}) {
  return (
    <ScratchDate
      material="petals"
      cover={`${ART}/scratch-cover.webp`}
      hint={hint}
      revealLabel={revealLabel}
      ariaLabel={ariaLabel}
      day={day}
      date={date}
      time={time}
      frame={(card: ReactNode) => (
        <div className="jb-sdf">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img className="sf" src={`${ART}/scratch-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
          {card}
        </div>
      )}
    >
      <DsiCountdown className="count sd-count" target={target} labels={labels} />
    </ScratchDate>
  );
}

/** Photos in marble jharokhas, a bulbul perched on some of them; tapping one opens the photo viewer. */
export function Jharokhas({ items, labels }: { items: LightboxItem[]; labels: LightboxLabels }) {
  const box = useRef<HTMLDivElement>(null);
  const viewer = useLightbox(items, labels, box);
  return (
    <>
      <div className="jgal" id="jgal" ref={box}>
        {items.map((g, n) => (
          <figure
            className="jhar"
            data-i={n}
            style={{ "--d": `${(n % 3) * 0.15}s`, "--b": `${-(n % 4) * 1.4}s` } as CSSProperties}
            role="button"
            tabIndex={0}
            aria-label={g.caption || `${labels.photo} ${n + 1}`}
            onClick={() => viewer.open(n)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); viewer.open(n); } }}
            key={n}
          >
            <div className="jw">
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
              <img className="photo" src={g.image} alt={g.caption ?? ""} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
              <img className="frame" src={`${ART}/gallery-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
              {n % 3 === 1 && (
                // eslint-disable-next-line @next/next/no-img-element -- static template artwork
                <img className={`perch${n % 2 ? "" : " flip"}`} src={`${ART}/${n % 2 ? "bulbul-2" : "bulbul-4"}.webp`} alt="" aria-hidden="true" loading="lazy" />
              )}
            </div>
            {g.caption && <figcaption>{g.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {viewer.node}
    </>
  );
}

/** A fountain basin with a jet, ripples and floating petals; the guest's rose drops into it once their reply is sent. */
export function Basin({ event }: { event: string }) {
  const [floated, setFloated] = useState(false);
  useEffect(() => {
    let timer = 0;
    const on = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { setFloated(true); sfx("drop", 900); }, 600);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearTimeout(timer); };
  }, [event]);
  return (
    <div className={floated ? "basin floated" : "basin"} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="jet" src={`${ART}/jet.webp`} alt="" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="bs" src={`${ART}/basin.webp`} alt="" loading="lazy" />
      <i className="rip" />
      <i className="rip b" />
      {[1, 4, 6].map((n, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- static template artwork
        <img className="fp" src={`${ART}/petal-${n}.webp`} alt="" style={{ "--x": `${34 + i * 14}%`, "--y": `${44 + (i % 2) * 8}%`, "--d": `${-i * 1.7}s` } as CSSProperties} loading="lazy" key={n} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="nr" src={`${ART}/rose.webp`} alt="" loading="lazy" />
    </div>
  );
}
