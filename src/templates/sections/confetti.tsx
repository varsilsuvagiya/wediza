"use client";

import { useEffect, useRef } from "react";

/** Read the template palette (CSS variables on the site root) for confetti colours. */
export function paletteColors(el: Element | null): string[] {
  if (!el) return [];
  const cs = getComputedStyle(el);
  return ["--w-accent", "--w-accent2", "--w-line", "--w-surface"].map((v) => cs.getPropertyValue(v).trim()).filter(Boolean);
}

type Piece = { x: number; y: number; vx: number; vy: number; w: number; h: number; r: number; vr: number; c: string; shape: 0 | 1 | 2; sway: number; phase: number };

/**
 * One-shot confetti burst from a point (viewport coordinates), drawn on a fixed, click-through canvas.
 * Skipped for reduced motion. Calls onDone when the last piece has fallen.
 */
export function ConfettiBurst({ x, y, colors, onDone }: { x: number; y: number; colors: string[]; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDone();
      return;
    }
    const dpr = window.devicePixelRatio || 1;
    const W = window.innerWidth;
    const H = window.innerHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    ctx.scale(dpr, dpr);
    const palette = colors.length ? colors : ["#c99a4a", "#b03a48", "#f4e3c1"];
    const pick = () => palette[Math.floor(Math.random() * palette.length)]!;
    const shape = (): 0 | 1 | 2 => { const n = Math.random(); return n < 0.2 ? 1 : n < 0.45 ? 2 : 0; };
    // Burst from the card, like a party popper.
    const pieces: Piece[] = Array.from({ length: 130 }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
      const sp = 7 + Math.random() * 9;
      return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, c: pick(), shape: shape(), sway: 0, phase: 0 };
    });
    // Then a soft shower from the top of the screen, drifting side to side.
    for (let i = 0; i < 90; i++) {
      pieces.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.6, vx: 0, vy: 1.5 + Math.random() * 2, w: 6 + Math.random() * 5, h: 8 + Math.random() * 7, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2, c: pick(), shape: shape(), sway: 0.6 + Math.random() * 1.2, phase: Math.random() * 6.28 });
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      const fade = Math.max(0, 1 - Math.max(0, t - start - 4200) / 1000);
      for (const p of pieces) {
        if (p.sway) {
          p.x += Math.sin((t - start) * 0.004 + p.phase) * p.sway;
          p.y += p.vy;
          p.r += p.vr;
        } else {
          p.vy += 0.28;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          p.r += p.vr;
        }
        if (p.y < H + 40) alive++;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.shape === 2) {
          // Curled streamer.
          ctx.strokeStyle = p.c;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-p.h, 0);
          ctx.bezierCurveTo(-p.h / 2, -p.w, p.h / 2, p.w, p.h, 0);
          ctx.stroke();
        } else if (p.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(p.r * 2));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (alive && fade > 0) raf = requestAnimationFrame(tick);
      else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one burst per mount
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[60] size-full" />;
}
