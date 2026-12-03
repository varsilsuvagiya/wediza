"use client";

import { useEffect, useRef } from "react";

export type GlowConfig = {
  /** How many glows float at once. */
  count: number;
  /** Where in the height (0 = top, 1 = bottom) the first glows start; later ones rise from the bottom edge. */
  top: number;
  /** Rising speed range, px per frame. */
  vy: [number, number];
  /** Size range, px (the soft halo is four times that). */
  r: [number, number];
  /** Sideways drift. */
  sway: number;
  /** Lowest brightness of the twinkle (0..1). */
  base: number;
  /** "r,g,b" of the bright core and of the faded edge. */
  core: string;
  edge: string;
};

/**
 * A canvas of soft golden glows that float up over the water and twinkle (the fireflies and sparks of the finale). It draws only while
 * it is on screen and not at all for guests who asked for reduced motion.
 */
export function GlowCanvas({ className, ...cfg }: GlowConfig & { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { count, top, sway, base, core, edge } = cfg;
  const [vy0, vy1] = cfg.vy, [r0, r1] = cfg.r;
  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    type Glow = { x: number; y: number; vy: number; r: number; ph: number };
    let w = 0, h = 0, pts: Glow[] = [], vis = false, raf = 0;
    const seed = (any: boolean): Glow => ({ x: Math.random() * w, y: any ? h * (top + Math.random() * (1 - top)) : h + 10, vy: vy0 + Math.random() * (vy1 - vy0), r: r0 + Math.random() * (r1 - r0), ph: Math.random() * 6 });
    const size = () => {
      const b = cv.getBoundingClientRect();
      w = b.width; h = b.height;
      cv.width = w * dpr; cv.height = h * dpr;
      pts = [];
      for (let i = 0; i < count; i++) pts.push(seed(true));
    };
    const step = (t: number) => {
      raf = 0;
      if (!vis) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      pts.forEach((p, i) => {
        p.y -= p.vy; p.x += Math.sin(t / 1300 + p.ph) * sway;
        if (p.y < h * 0.2) pts[i] = seed(false);
        const a = Math.min(1, (p.y - h * 0.2) / (h * 0.3)) * (base + (1 - base) * Math.sin(t / 450 + p.ph));
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(${core},${Math.max(0, a)})`);
        g.addColorStop(1, `rgba(${edge},0)`);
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
  }, [count, top, vy0, vy1, r0, r1, sway, base, core, edge]);
  return <canvas className={className} ref={ref} aria-hidden="true" />;
}
