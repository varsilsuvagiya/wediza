import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Velvet Maharaja vector assets (original artwork): guilloché rosette monogram frame, engraved
 * floral corners, double-ruled foil border, heritage divider, crest seal, floral spray and
 * cartouche labels. All drawn in currentColor or palette variables; no raster images.
 */

export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** Guilloché rosette: overlapping rotated ellipses like banknote engraving. */
export function Rosette({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="0.45" opacity="0.9">
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse key={i} cx="60" cy="60" rx="54" ry="24" transform={`rotate(${i * 10} 60 60)`} />
        ))}
      </g>
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="60" r="59.2" fill="none" stroke="currentColor" strokeWidth="0.4" />
    </svg>
  );
}

/** Monogram: initials set in the display face over the rosette, inside a solid medallion. */
export function MonogramMedal({ a, b, className, solid = "var(--w-accent2)" }: { a: string; b: string; className?: string; solid?: string }) {
  return (
    <div className={cn("relative grid place-items-center text-[var(--w-line)]", className)} aria-hidden>
      <Rosette className="absolute inset-0 size-full" />
      <div className="absolute inset-[24%] rounded-full border border-current" style={{ background: solid }} />
      <span className="w-display relative leading-none" style={{ color: "var(--wzv-gold-hi, var(--w-surface))" }}>
        {initial(a)}
        <span className="w-script mx-[0.08em] text-[0.62em]">&amp;</span>
        {initial(b)}
      </span>
    </div>
  );
}

/** Engraved floral corner: lotus bud with curling acanthus scrolls. Points to top-left; rotate for others. */
export function Corner({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 80" className={className} style={style} aria-hidden>
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M4 76V12Q4 4 12 4H76" strokeWidth="1.1" />
        <path d="M9 76V16Q9 9 16 9H76" strokeWidth="0.5" />
        <path d="M16 40C16 26 26 16 40 16" strokeWidth="0.8" />
        <path d="M16 40c6 0 10-4 10-10s-6-8-8-4" strokeWidth="0.7" />
        <path d="M40 16c0 6-4 10-10 10s-8-6-4-8" strokeWidth="0.7" />
        <path d="M22 22c4-8 12-8 14-4-6 0-10 2-14 4zM22 22c-8 4-8 12-4 14 0-6 2-10 4-14z" strokeWidth="0.6" />
        {[48, 56, 64].map((x) => (
          <path key={x} d={`M${x} 13q3-4 6 0`} strokeWidth="0.5" />
        ))}
        {[48, 56, 64].map((y) => (
          <path key={y} d={`M13 ${y}q-4 3 0 6`} strokeWidth="0.5" />
        ))}
      </g>
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
    </svg>
  );
}

const CORNERS = ["top-0 left-0", "top-0 right-0 rotate-90", "bottom-0 right-0 rotate-180", "bottom-0 left-0 -rotate-90"];

/** Double-ruled antique foil border with four engraved corners. Place inside a relative box. */
export function FoilFrame({ className, corner = "size-14 sm:size-20" }: { className?: string; corner?: string }) {
  return (
    <div className={cn("pointer-events-none absolute text-[var(--w-line)]", className)} aria-hidden>
      <div className="absolute inset-0 border border-current" />
      <div className="absolute inset-[6px] border border-current opacity-60" />
      {CORNERS.map((c) => (
        <Corner key={c} className={cn("absolute", corner, c)} />
      ))}
    </div>
  );
}

/** Heritage divider: hairlines, lozenges and a small lotus. */
export function Divider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 20" className={cn("mx-auto block h-5 w-48 text-[var(--w-line)]", className)} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="0.7">
        <path d="M4 10h72M124 10h72" />
        <path d="M14 13h56M130 13h56" opacity="0.6" />
        <path d="M100 2c5 5 5 11 0 16-5-5-5-11 0-16zM100 18c-7-1-12-5-14-10 7 0 12 4 14 10zM100 18c7-1 12-5 14-10-7 0-12 4-14 10z" />
      </g>
      <path d="M80 10l3-3 3 3-3 3zM114 10l3-3 3 3-3 3z" fill="currentColor" />
    </svg>
  );
}

/** Crest seal: scalloped foil medal with a chhatri finial and initials. Not a real insignia. */
export function CrestSeal({ a, b, className }: { a: string; b: string; className?: string }) {
  const scallops = Array.from({ length: 24 }, (_, i) => {
    const t = (i / 24) * Math.PI * 2;
    return `${(50 + Math.cos(t) * 44).toFixed(2)},${(54 + Math.sin(t) * 44).toFixed(2)}`;
  });
  return (
    <svg viewBox="0 0 100 104" className={cn("text-[var(--w-line)]", className)} aria-hidden>
      <g fill="none" stroke="currentColor">
        {scallops.map((pt, i) => (
          <circle key={i} cx={pt.split(",")[0]} cy={pt.split(",")[1]} r="4.6" strokeWidth="0.6" />
        ))}
        <circle cx="50" cy="54" r="40" strokeWidth="1.1" fill="var(--w-accent2)" />
        <circle cx="50" cy="54" r="34" strokeWidth="0.5" />
        <path d="M38 22h24M40 22c0-6 4-10 10-12 6 2 10 6 10 12M50 4v6" strokeWidth="1" fill="var(--w-accent2)" />
      </g>
      <text x="50" y="63" textAnchor="middle" fontSize="24" className="w-display" fill="var(--wzv-gold-hi, var(--w-surface))" style={{ fontFamily: "var(--w-font-display)" }}>
        {initial(a)}·{initial(b)}
      </text>
    </svg>
  );
}

/** Engraved floral spray (poppy and marigold) in single-weight line. */
export function FloralSpray({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 160" className={cn("text-[var(--w-line)]", className)} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round">
        <path d="M60 158C58 120 62 90 60 50" />
        <path d="M60 110C44 104 34 92 30 76M60 92c16-6 26-18 30-34" />
        <path d="M60 50c-10-2-16-10-14-20 6 2 10 6 14 12 4-6 8-10 14-12 2 10-4 18-14 20z" />
        <path d="M46 30c4-12 24-12 28 0" />
        <circle cx="30" cy="70" r="9" />
        <circle cx="30" cy="70" r="4" />
        <circle cx="90" cy="52" r="9" />
        <circle cx="90" cy="52" r="4" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M60 ${140 - i * 14}c${i % 2 ? 10 : -10} -2 ${i % 2 ? 16 : -16} -8 ${i % 2 ? 18 : -18} -14`} strokeWidth="0.6" />
        ))}
      </g>
    </svg>
  );
}

/** Cartouche label plate (engraved scroll ends). Text is laid over it by the caller. */
export function Cartouche({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 44" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M18 4H222Q236 22 222 40H18Q4 22 18 4Z" fill="var(--w-accent2)" stroke="var(--w-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d="M22 8H218Q229 22 218 36H22Q11 22 22 8Z" fill="none" stroke="var(--w-line)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Drop-cap initial in a small engraved square. */
export function DropCap({ letter }: { letter: string }) {
  return (
    <span className="wzv-dropcap w-display float-left mt-1 mr-3 grid size-14 place-items-center border border-[var(--w-line)] text-4xl" aria-hidden>
      {letter}
    </span>
  );
}
