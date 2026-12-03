"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { materials } from "./materials";

type Props = {
  material?: keyof typeof materials;
  /** Words on the foil ("Scratch the gold leaf"). */
  hint: string;
  /** Text of the "can't scratch" fallback button. */
  revealLabel: string;
  ariaLabel: string;
  day?: string;
  date: string;
  time?: string;
  /** A painted cover for the foil (a picture URL); the material's drawn version shows until it has loaded. */
  cover?: string;
  /** Wraps the card in the template's own artwork (a client component may pass this). */
  frame?: (card: ReactNode) => ReactNode;
  /** The date has been revealed; `quiet` is true when it was already open on arrival. */
  onOpen?: (quiet: boolean) => void;
  /** The countdown; it is revealed once the date is out. */
  children: ReactNode;
};

/**
 * The date hides under a foil the guest rubs away; the countdown appears once it is out.
 * Behaviour is ported from the original kit (canvas foil, flying dust, 24% cleared opens it, keyboard and button fallbacks).
 * The effect is imperative on purpose: it never re-renders.
 */
export function ScratchDate({ material = "gold", hint, revealLabel, ariaLabel, day, date, time, cover, frame, onOpen, children }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const foilRef = useRef<HTMLCanvasElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const toolRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const mat = materials[material] ?? materials.gold;
  const opened = useRef(onOpen);
  useEffect(() => { opened.current = onOpen; });

  useEffect(() => {
    const wrap = wrapRef.current, card = cardRef.current, foil = foilRef.current, dustC = dustRef.current, btn = btnRef.current;
    const tool = toolRef.current;
    if (!wrap || !card || !foil || !dustC || !btn) return;
    const ctx = foil.getContext("2d", { willReadFrequently: true });
    const dctx = dustC.getContext("2d");
    if (!ctx || !dctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const key = "dsi.sd." + location.pathname;
    let already = false;
    try { already = sessionStorage.getItem(key) === "1"; } catch { /* storage blocked */ }

    const ac = new AbortController();
    const { signal } = ac;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, down = false, last: [number, number] | null = null, moves = 0, done = false, touched = false, rubs = 0;
    const timers: number[] = [];
    const coverImg = cover ? new Image() : null;

    function size() {
      const r = card!.getBoundingClientRect();
      if (!r.width) return;
      w = r.width; h = r.height;
      for (const cv of [foil!, dustC!]) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.clearRect(0, 0, w, h);
      mat.paint(ctx!, w, h, coverImg && coverImg.complete && coverImg.naturalWidth ? coverImg : null);
    }
    size();
    if (coverImg && cover) {
      coverImg.onload = () => { if (!touched && !done) size(); };
      coverImg.src = cover;
    }
    // the card can still be settling (web fonts, images above it) when first painted
    window.addEventListener("resize", () => { if (!touched && !done) size(); }, { passive: true, signal });
    timers.push(window.setTimeout(() => { if (!touched && !done) size(); }, 500));
    let ro: ResizeObserver | null = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(() => {
        if (touched || done) { ro?.disconnect(); return; }
        const r = card.getBoundingClientRect();
        if (r.width && Math.abs(r.width - w) > 1) size();
      });
      ro.observe(card);
    }

    // dust that flies off the stroke
    type Bit = { x: number; y: number; vx: number; vy: number; r: number; a: number; c: string; rot?: number };
    const bits: Bit[] = [];
    let running = false;
    function step() {
      dctx!.clearRect(0, 0, w, h);
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.x += b.vx; b.y += b.vy; b.vy += 0.13; b.a -= 0.022;
        if (b.a <= 0) { bits.splice(i, 1); continue; }
        dctx!.globalAlpha = b.a; dctx!.fillStyle = b.c;
        if (mat.bit) mat.bit(dctx!, b);
        else { dctx!.beginPath(); dctx!.arc(b.x, b.y, b.r, 0, 6.283); dctx!.fill(); }
      }
      dctx!.globalAlpha = 1;
      if (bits.length) requestAnimationFrame(step); else running = false;
    }
    function puff(x: number, y: number) {
      if (reduce) return;
      for (let i = 0; i < 4; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 2.6, vy: -Math.random() * 2.2 - 0.4, r: 1 + Math.random() * 2.2, a: 1, c: mat.dust[(Math.random() * mat.dust.length) | 0] });
      if (!running) { running = true; requestAnimationFrame(step); }
    }

    const at = (e: PointerEvent): [number, number] => { const r = card.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function rub(a: [number, number], b: [number, number]) {
      ctx!.globalCompositeOperation = "destination-out";
      ctx!.lineCap = ctx!.lineJoin = "round";
      ctx!.lineWidth = mat.brush;
      ctx!.beginPath(); ctx!.moveTo(a[0], a[1]); ctx!.lineTo(b[0], b[1]); ctx!.stroke();
      ctx!.beginPath(); ctx!.arc(b[0], b[1], mat.brush / 2, 0, 6.283); ctx!.fill();
    }
    function cleared() {
      const d = ctx!.getImageData(0, 0, foil!.width, foil!.height).data;
      let gone = 0, tot = 0;
      for (let i = 3; i < d.length; i += 4 * 31) { tot++; if (d[i] < 60) gone++; }
      return tot ? gone / tot : 1;
    }
    function open(quiet?: boolean) {
      if (done) return;
      done = true;
      card!.classList.add("done"); card!.classList.remove("touching");
      wrap!.classList.add("open");
      btn!.hidden = true;
      bits.length = 0; dctx!.clearRect(0, 0, w, h);
      try { sessionStorage.setItem(key, "1"); } catch { /* storage blocked */ }
      if (!quiet) { try { navigator.vibrate?.([10, 40, 18]); } catch { /* unsupported */ } }
      opened.current?.(!!quiet);
    }

    card.addEventListener("pointerdown", (e) => {
      if (done) return;
      down = touched = true; last = at(e); rub(last, last); puff(last[0], last[1]);
      card.classList.add("touching");
      if (tool) { tool.style.left = last[0] + "px"; tool.style.top = last[1] + "px"; }
      try { card.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    }, { signal });
    card.addEventListener("pointermove", (e) => {
      if (done) return;
      const p = at(e);
      if (tool) { tool.style.left = p[0] + "px"; tool.style.top = p[1] + "px"; }
      if (e.pointerType === "mouse" && !down) { card.classList.add("touching"); return; }
      if (!down || !last) return;
      rub(last, p); puff(p[0], p[1]); last = p;
      if (++moves % 6 === 0 && cleared() >= 0.36) open();
    }, { signal });
    const up = () => {
      if (!down) return;
      down = false; rubs++;
      // generous: a good rub is enough, and after a few goes it opens anyway
      if (!done && (cleared() >= 0.24 || rubs >= 5)) open();
    };
    card.addEventListener("pointerup", up, { signal });
    card.addEventListener("pointercancel", up, { signal });
    card.addEventListener("pointerleave", () => { if (!down) card.classList.remove("touching"); }, { signal });
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }, { signal });
    btn.addEventListener("click", () => open(), { signal });

    if (already) open(true);

    return () => {
      ac.abort();
      ro?.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [mat, cover]);

  return (
    <div className="sd" ref={wrapRef}>
      {(frame ?? ((card: ReactNode) => card))(
        <div className="sd-card" role="button" tabIndex={0} aria-label={ariaLabel} data-mat={material} ref={cardRef}>
          <div className="sd-under">
            {day && <div className="sd-day">{day}</div>}
            <div className="sd-date">{date}</div>
            <div className="sd-rule" />
            {time && <div className="sd-time">{time}</div>}
          </div>
          <canvas className="sd-foil" ref={foilRef} />
          <canvas className="sd-dust" ref={dustRef} />
          <div className="sd-hint">{hint}</div>
          {mat.tool && <div className="sd-tool" ref={toolRef}>{mat.tool}</div>}
        </div>,
      )}
      <button className="sd-reveal" type="button" ref={btnRef}>
        {revealLabel}
      </button>
      {children}
    </div>
  );
}
