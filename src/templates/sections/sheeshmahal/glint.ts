/**
 * Mirror glints, ported from the original script: tiny reflections that twinkle on a <canvas> and brighten where "the light" is, which is
 * the pointer on a computer, the tilt of a phone, or a slow drifting light when nobody is moving. A canvas only draws while it is on screen.
 */

export type GlintOpts = {
  /** Share of the canvas height the glints are spread over (default all of it). */
  zone?: number;
  /** More glints near the top. */
  top?: boolean;
  max?: number;
  /** Pixels of canvas area per glint. */
  per?: number;
  r?: number;
  gain?: number;
};
export type GlintHandle = {
  /** A wave of glints spreads outwards from (x, y), in 0..1 of the canvas. */
  wave: (x: number, y: number) => void;
  gain: (g: number) => void;
  destroy: () => void;
};

/** The settings of the canvases on the page. */
export const GLINT_KINDS: Record<"hall" | "soft" | "vignette", GlintOpts> = {
  hall: { zone: 0.66, top: true, max: 170, per: 5200 },
  soft: { max: 60, per: 14000, r: 1.3, gain: 0.7 },
  vignette: { max: 40, per: 5000, zone: 0.7, top: true },
};

type Light = { x: number; y: number; on: boolean; t: number };
const light: Light = { x: 0.5, y: 0.4, on: false, t: 0 };
let listening = false;

function onTilt(e: DeviceOrientationEvent) {
  if (e.gamma == null) return;
  light.x = Math.max(0, Math.min(1, 0.5 + e.gamma / 50));
  light.y = Math.max(0, Math.min(1, 0.5 + ((e.beta ?? 45) - 45) / 60));
  light.on = true;
  light.t = performance.now();
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };

/** Starts listening for the phone's tilt (iOS asks the guest first, so call this from a tap; Android needs nothing). */
export function askTilt() {
  try {
    const D = (window as unknown as { DeviceOrientationEvent?: OrientationCtor }).DeviceOrientationEvent;
    if (!D) return;
    if (D.requestPermission) {
      D.requestPermission().then((s) => { if (s === "granted") window.addEventListener("deviceorientation", onTilt); }).catch(() => {});
    } else {
      window.addEventListener("deviceorientation", onTilt);
    }
  } catch { /* no tilt sensor */ }
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("pointermove", (e) => { light.x = e.clientX / window.innerWidth; light.y = e.clientY / window.innerHeight; light.on = true; light.t = performance.now(); }, { passive: true });
  const D = (window as unknown as { DeviceOrientationEvent?: OrientationCtor }).DeviceOrientationEvent;
  if (!(D && D.requestPermission)) askTilt(); // Android: no permission needed
}

type Point = { x: number; y: number; r: number; sp: number; ph: number; g: boolean };

export function createGlint(cv: HTMLCanvasElement, o: GlintOpts = {}): GlintHandle | null {
  const ctx = cv.getContext("2d");
  const host = cv.parentElement;
  if (!ctx || !host) return null;
  listen();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let w = 0, h = 0, pts: Point[] = [], vis = false, raf = 0, wave: { x: number; y: number; t: number } | null = null, gain = o.gain ?? 1;
  let start = performance.now();

  const seed = () => {
    const r = cv.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const n = Math.round(Math.min(o.max ?? 150, (w * h) / (o.per ?? 6500)));
    pts = [];
    for (let i = 0; i < n; i++) {
      const y = Math.pow(Math.random(), o.top ? 1.6 : 1) * (o.zone ?? 1);
      pts.push({ x: Math.random(), y, r: (o.r ?? 1.6) * (0.6 + Math.random() * 1.1), sp: 0.8 + Math.random() * 2.6, ph: Math.random() * 7, g: Math.random() < 0.65 });
    }
  };

  const frame = (now: number) => {
    raf = 0;
    if (!vis) return;
    const t = (now - start) / 1000, rect = cv.getBoundingClientRect();
    // the light in this canvas's own coordinates (or a slow drift when nobody is moving)
    let lx: number, ly: number;
    if (light.on && now - light.t < 6000) { lx = (light.x * window.innerWidth - rect.left) / w; ly = (light.y * window.innerHeight - rect.top) / h; }
    else { lx = 0.5 + 0.32 * Math.sin(t * 0.23); ly = 0.42 + 0.22 * Math.sin(t * 0.31 + 1); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const p of pts) {
      let on = 1;
      if (wave) {
        const dd = Math.hypot(p.x - wave.x, ((p.y - wave.y) * h) / w), at = wave.t + dd * 2.2;
        on = Math.max(0, Math.min(1, (t - at) * 2));
        if (!on) continue;
      }
      const tw = 0.5 + 0.5 * Math.sin(t * p.sp + p.ph), dx = p.x - lx, dy = ((p.y - ly) * h) / w, near = Math.exp(-(dx * dx + dy * dy) / 0.05);
      let a = (0.12 + tw * 0.35 + near * tw * 1.1) * on * gain;
      if (a < 0.05) continue;
      a = Math.min(1, a);
      const x = p.x * w, y = p.y * h, s = p.r * (0.7 + near * 1.8 + (wave && on < 1 ? 1.5 * (1 - on) : 0));
      const c = p.g ? "255,214,140" : "255,250,236";
      const gr = ctx.createRadialGradient(x, y, 0, x, y, s * 3.2);
      gr.addColorStop(0, `rgba(${c},${a})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(x, y, s * 3.2, 0, 6.283);
      ctx.fill();
      if (a > 0.45) {
        ctx.strokeStyle = `rgba(${c},${a * 0.8})`;
        ctx.lineWidth = 0.8;
        const L = s * (4 + near * 6);
        ctx.beginPath();
        ctx.moveTo(x - L, y); ctx.lineTo(x + L, y);
        ctx.moveTo(x, y - L); ctx.lineTo(x, y + L);
        ctx.stroke();
      }
    }
    if (!still) raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf && vis) raf = requestAnimationFrame(frame); };

  seed();
  const ro = "ResizeObserver" in window ? new ResizeObserver(() => { seed(); go(); }) : null;
  ro?.observe(host);
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => { vis = es[0].isIntersecting && !document.hidden; go(); }) : null;
  if (io) io.observe(host); else { vis = true; go(); }
  const onVis = () => { vis = !document.hidden; go(); };
  document.addEventListener("visibilitychange", onVis);

  return {
    wave(x, y) { start = performance.now(); wave = { x, y, t: 0 }; go(); },
    gain(g) { gain = g; go(); },
    destroy() {
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
