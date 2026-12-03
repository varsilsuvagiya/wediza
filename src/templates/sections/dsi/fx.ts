/**
 * Particle effects for the openings (dust, petals, rice, confetti ...), ported from the original open.js `fx()`.
 * One canvas, one animation loop; bursts and an optional steady rain.
 */

export type FxKind = "dust" | "sparks" | "petal" | "rice" | "pearl" | "leaf" | "confetti" | "bubbles";
type Opts = { kind?: FxKind; speed?: number; r?: number; life?: number; explode?: boolean; fountain?: boolean; lift?: number; spin?: number; sway?: number; colors?: string[] };
export type FxConfig = { kind?: FxKind; colors?: string[]; rain?: number; max?: number; r?: number; life?: number; spin?: number; sway?: number; fall?: number };
export type Fx = { burst: (n: number, x?: number | null, y?: number | null, o?: Opts) => void; /** Changes how often a particle falls or rises by itself (0 = none). */ rain: (rate: number) => void; stop: () => void };

type Part = { k: FxKind; x: number; y: number; vx: number; vy: number; life: number; a: number; rot: number; vr: number; r: number; c: string; max: number; sway: number; ph: number; drag?: number; g?: number };

const rising = (k: FxKind) => k === "dust" || k === "sparks" || k === "bubbles";

export function createFx(canvas: HTMLCanvasElement, cfg: FxConfig = {}): Fx {
  const noop: Fx = { burst: () => {}, rain: () => {}, stop: () => {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return noop;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0, raf = 0, running = true;
  let rate = cfg.rain ?? 0;
  const maxCount = cfg.max ?? 90;
  const colors = cfg.colors ?? ["#fff"];
  const parts: Part[] = [];

  const size = () => {
    const r = canvas.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener("resize", size);

  function make(x: number, y: number, o: Opts = {}): Part {
    const k = o.kind ?? cfg.kind ?? "dust";
    const sp = o.speed ?? 3;
    const ang = Math.random() * Math.PI * 2;
    const cols = o.colors ?? colors;
    const p: Part = {
      k, x, y, life: 0, a: 0, rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * (o.spin ?? cfg.spin ?? 0.06),
      r: (o.r ?? cfg.r ?? 3) * (0.55 + Math.random() * 0.9), c: cols[(Math.random() * cols.length) | 0],
      max: o.life ?? cfg.life ?? 200 + Math.random() * 220, sway: o.sway ?? cfg.sway ?? 0.6, ph: Math.random() * 100, vx: 0, vy: 0,
    };
    if (o.explode) { p.vx = Math.cos(ang) * sp * (0.4 + Math.random()); p.vy = Math.sin(ang) * sp * (0.4 + Math.random()) - (o.lift ?? 0); p.drag = 0.965; }
    else if (o.fountain) { p.vx = (Math.random() - 0.5) * sp; p.vy = -(sp * (0.8 + Math.random())); p.drag = 0.99; p.g = 0.08; }
    else { p.vx = (Math.random() - 0.5) * 0.5; p.vy = rising(k) ? -(0.25 + Math.random() * 0.8) : (0.5 + Math.random() * 1.3) * (cfg.fall ?? 1); }
    return p;
  }

  function shape(p: Part) {
    ctx!.save();
    ctx!.globalAlpha = p.a;
    ctx!.translate(p.x, p.y);
    ctx!.rotate(p.rot);
    ctx!.fillStyle = p.c;
    switch (p.k) {
      case "sparks":
      case "dust":
        ctx!.shadowBlur = p.r * 4; ctx!.shadowColor = p.c;
        ctx!.beginPath(); ctx!.arc(0, 0, p.r, 0, 6.283); ctx!.fill(); break;
      case "petal":
        ctx!.beginPath(); ctx!.ellipse(0, 0, p.r * 1.9, p.r * 0.95, 0, 0, 6.283); ctx!.fill();
        ctx!.globalAlpha = p.a * 0.35; ctx!.fillStyle = "#fff"; ctx!.beginPath(); ctx!.ellipse(-p.r * 0.5, -p.r * 0.2, p.r * 0.7, p.r * 0.3, 0, 0, 6.283); ctx!.fill(); break;
      case "rice":
        ctx!.beginPath(); ctx!.ellipse(0, 0, p.r * 0.55, p.r * 1.3, 0, 0, 6.283); ctx!.fill(); break;
      case "pearl": {
        const g = ctx!.createRadialGradient(-p.r * 0.35, -p.r * 0.35, p.r * 0.1, 0, 0, p.r);
        g.addColorStop(0, "#fff"); g.addColorStop(1, p.c); ctx!.fillStyle = g;
        ctx!.beginPath(); ctx!.arc(0, 0, p.r, 0, 6.283); ctx!.fill(); break;
      }
      case "leaf":
        ctx!.beginPath();
        for (let i = 0; i < 10; i++) { const rr = i % 2 ? p.r * 0.55 : p.r * 1.4, aa = (i / 10) * 6.283 - 1.571; ctx!.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        ctx!.closePath(); ctx!.fill(); break;
      case "confetti":
        ctx!.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); break;
      case "bubbles":
        ctx!.strokeStyle = p.c; ctx!.lineWidth = 1; ctx!.beginPath(); ctx!.arc(0, 0, p.r, 0, 6.283); ctx!.stroke(); break;
      default:
        ctx!.beginPath(); ctx!.arc(0, 0, p.r, 0, 6.283); ctx!.fill();
    }
    ctx!.restore();
  }

  function tick() {
    ctx!.clearRect(0, 0, W, H);
    if (rate && parts.length < maxCount && Math.random() < rate) {
      const k = cfg.kind ?? "dust";
      parts.push(make(Math.random() * W, rising(k) ? H + 8 : -12));
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life++;
      if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      if (p.g) p.vy += p.g;
      else if (p.drag && !rising(p.k)) p.vy += 0.03;
      p.x += p.vx + Math.sin((p.life + p.ph) / 38) * p.sway * 0.35;
      p.y += p.vy;
      p.rot += p.vr;
      const fadeIn = Math.min(1, p.life / 18);
      const fadeOut = p.life > p.max * 0.72 ? Math.max(0, 1 - (p.life - p.max * 0.72) / (p.max * 0.28)) : 1;
      p.a = fadeIn * fadeOut;
      if (p.life > p.max || p.y > H + 40 || p.y < -70 || p.x < -60 || p.x > W + 60) parts.splice(i, 1);
      else shape(p);
    }
    if (running) raf = requestAnimationFrame(tick);
  }
  if (!reduce) tick();

  return {
    burst(n, x, y, o) {
      if (reduce || !running) return;
      for (let i = 0; i < n; i++) parts.push(make(x ?? Math.random() * W, y ?? Math.random() * H, o));
    },
    rain(v) {
      rate = v;
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      ctx.clearRect(0, 0, W, H);
    },
  };
}
