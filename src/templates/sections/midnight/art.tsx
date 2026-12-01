import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Midnight Royale artwork: original vector drawings only. An astrolabe ring (concentric gold
 * rings, degree ticks and a star-shaped rete pointer), four- and eight-point stars, a moon with
 * soft light, moon-phase dividers, constellation lines, a compass rose and a chhatri skyline.
 * Colours come from the palette variables, so a customised palette carries through.
 */

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Deterministic pseudo-random sequence (same on server and client: no hydration drift). */
function seq(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Fixed star positions (percent) with size and twinkle delay. */
export function starPoints(count: number, seed = 7) {
  const rnd = seq(seed);
  return Array.from({ length: count }, () => ({
    x: r2(rnd() * 100),
    y: r2(rnd() * 100),
    r: r2(0.5 + rnd() * 1.3),
    d: r2(rnd() * 6),
  }));
}

/** Four-point star path centred at 0,0 with radius 1. */
export const STAR4 = "M0 -1C0.1 -0.25 0.25 -0.1 1 0C0.25 0.1 0.1 0.25 0 1C-0.1 0.25 -0.25 0.1 -1 0C-0.25 -0.1 -0.1 -0.25 0 -1Z";

export function Star({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-1 -1 2 2" className={className} style={style} aria-hidden>
      <path d={STAR4} fill="var(--w-accent)" />
    </svg>
  );
}

/** Eight-point star: two four-point stars, one turned 45 degrees. */
export function Star8({ className, fill = "var(--w-accent)" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="-1 -1 2 2" className={className} aria-hidden>
      <path d={STAR4} fill={fill} />
      <path d={STAR4} fill={fill} transform="rotate(45) scale(0.62)" />
    </svg>
  );
}

/** A quiet field of small stars; a few of them twinkle (CSS, disabled for reduced motion). */
export function StarField({ count = 36, seed = 7, className }: { count?: number; seed?: number; className?: string }) {
  return (
    <svg className={cn("pointer-events-none", className)} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {starPoints(count, seed).map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r * 0.12}
          fill={i % 5 === 0 ? "var(--w-accent)" : "var(--w-text)"}
          opacity={0.55}
          className={i % 4 === 0 ? "wzm-twinkle" : undefined}
          style={i % 4 === 0 ? { animationDelay: `-${s.d}s` } : undefined}
        />
      ))}
    </svg>
  );
}

/** Ivory moon with a soft halo. `phase` 0 = full, otherwise a crescent shadow of that offset. */
export function Moon({ className, phase = 0, halo = true }: { className?: string; phase?: number; halo?: boolean }) {
  const id = `wzm-moon-${phase}`;
  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden>
      <defs>
        <radialGradient id={`${id}-h`}>
          <stop offset="0.35" stopColor="var(--w-text)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--w-text)" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-m`}>
          <circle r="26" fill="#fff" />
          {phase !== 0 && <circle r="26" cx={phase} cy={-phase * 0.15} fill="#000" />}
        </mask>
      </defs>
      {halo && <circle r="60" fill={`url(#${id}-h)`} />}
      <circle r="26" fill="var(--w-text)" mask={`url(#${id}-m)`} />
      <g mask={`url(#${id}-m)`} fill="var(--w-muted)" opacity="0.35">
        <circle cx="-8" cy="-6" r="4" />
        <circle cx="7" cy="9" r="3" />
        <circle cx="10" cy="-10" r="2" />
      </g>
    </svg>
  );
}

/**
 * The signature astrolabe ring: two outer rings, 72 degree ticks (longer every 30 degrees),
 * an inner dotted ring and a rete with eight-point star tips. `draw` animates the rings in.
 */
export function Astrolabe({ className, draw, spin }: { className?: string; draw?: boolean; spin?: boolean }) {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i * 5 * Math.PI) / 180;
    const long = i % 6 === 0;
    const r1 = long ? 86 : 90;
    return { x1: r2(Math.cos(a) * r1), y1: r2(Math.sin(a) * r1), x2: r2(Math.cos(a) * 95), y2: r2(Math.sin(a) * 95), long };
  });
  const tips = [0, 90, 180, 270];
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden>
      <g fill="none" stroke="var(--w-accent)" vectorEffect="non-scaling-stroke">
        <circle r="97" strokeWidth="0.8" pathLength={1} className={draw ? "wzm-draw" : undefined} />
        <circle r="84" strokeWidth="0.5" pathLength={1} className={draw ? "wzm-draw" : undefined} style={draw ? { animationDelay: "0.2s" } : undefined} />
        <circle r="72" strokeWidth="0.35" strokeDasharray="0.6 3" opacity="0.8" />
      </g>
      <g stroke="var(--w-accent)" strokeWidth="0.5">
        {ticks.map((t, i) => (
          <line key={i} {...{ x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2 }} opacity={t.long ? 1 : 0.6} />
        ))}
      </g>
      <g className={spin ? "wzm-spin" : undefined} style={{ transformOrigin: "0 0" }}>
        <g fill="none" stroke="var(--w-accent)" strokeWidth="0.4" opacity="0.75">
          <path d="M0 -72Q24 0 0 72Q-24 0 0 -72Z" />
          <path d="M-72 0Q0 24 72 0Q0 -24 -72 0Z" />
        </g>
        {tips.map((deg) => (
          <path key={deg} d={STAR4} fill="var(--w-accent)" transform={`rotate(${deg}) translate(0 -72) scale(4)`} />
        ))}
      </g>
    </svg>
  );
}

/** Moon-phase divider: new, crescent, half, gibbous, full and back, with hairlines. */
export function PhaseDivider({ className }: { className?: string }) {
  const phases = [0.15, 0.4, 0.7, 1, 0.7, 0.4, 0.15];
  return (
    <svg viewBox="0 0 200 16" className={cn("mx-auto block", className)} aria-hidden>
      <line x1="0" y1="8" x2="38" y2="8" stroke="var(--w-accent)" strokeWidth="0.4" />
      <line x1="162" y1="8" x2="200" y2="8" stroke="var(--w-accent)" strokeWidth="0.4" />
      {phases.map((f, i) => {
        const cx = 52 + i * 16;
        return (
          <g key={i}>
            <circle cx={cx} cy="8" r="4.5" fill="none" stroke="var(--w-accent)" strokeWidth="0.5" />
            <circle cx={cx} cy="8" r={r2(4.5 * f)} fill="var(--w-accent)" />
          </g>
        );
      })}
    </svg>
  );
}

/** Constellation: points joined by fine lines with a star at each point. */
export function Constellation({ points, className }: { points: [number, number][]; className?: string }) {
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d={d} fill="none" stroke="var(--w-accent)" strokeWidth="0.3" strokeDasharray="1 1.5" />
      {points.map(([x, y], i) => (
        <path key={i} d={STAR4} fill="var(--w-accent)" transform={`translate(${x} ${y}) scale(${i % 2 ? 1.4 : 2})`} />
      ))}
    </svg>
  );
}

/** Compass rose for the star-chart venue card. */
export function Compass({ className }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <circle r="46" fill="none" stroke="var(--w-accent)" strokeWidth="0.5" />
      <circle r="38" fill="none" stroke="var(--w-accent)" strokeWidth="0.3" strokeDasharray="1 2" />
      <path d={STAR4} fill="var(--w-accent)" transform="scale(34)" />
      <path d={STAR4} fill="var(--w-accent2)" stroke="var(--w-accent)" strokeWidth="0.03" transform="rotate(45) scale(20)" />
      <text y="-40" textAnchor="middle" fontSize="7" fill="var(--w-accent)" className="w-body">N</text>
    </svg>
  );
}

/** Royal chhatri skyline under the closing moon. */
export function Skyline({ className }: { className?: string }) {
  const dome = (x: number, w: number, h: number) =>
    `M${x} 60V${60 - h}h${r2(w * 0.1)}Q${x + w / 2} ${60 - h - w * 0.75} ${r2(x + w * 0.9)} ${60 - h}h${r2(w * 0.1)}V60Z`;
  return (
    <svg viewBox="0 0 200 60" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <g fill="var(--w-surface)" stroke="var(--w-accent)" strokeWidth="0.3">
        <path d={dome(4, 22, 14)} />
        <path d={dome(30, 30, 22)} />
        <path d={dome(84, 32, 30)} />
        <path d={dome(140, 30, 22)} />
        <path d={dome(174, 22, 14)} />
        <path d="M0 60V50H200V60Z" />
      </g>
      <path d={STAR4} fill="var(--w-accent)" transform="translate(100 12) scale(2)" />
    </svg>
  );
}

/** Monogram of the couple's initials inside a small ring (no photos needed). */
export function RingMonogram({ a, b, className }: { a: string; b: string; className?: string }) {
  const i = (s: string) => Array.from(s.trim())[0] ?? "";
  return (
    <div className={cn("relative grid place-items-center", className)}>
      <Astrolabe className="absolute inset-0 size-full" />
      <span className="w-display relative" style={{ color: "var(--w-accent)" }}>
        {i(a)}
        <span className="mx-[0.12em] text-[0.55em]" style={{ color: "var(--w-muted)" }}>
          &amp;
        </span>
        {i(b)}
      </span>
    </div>
  );
}
