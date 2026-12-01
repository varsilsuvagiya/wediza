import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Ivory Dynasty line art: single-weight champagne-gold strokes (arch, lotus, chhatri, corners),
 * an embossed monogram and a foil divider. Original vector drawings; colours from the palette.
 */

/** Slim palace arch (viewBox 0 0 100 150): straight jambs, a gently pointed crown. */
export const ARCH = "M3 150V58C3 30 24 10 50 2C76 10 97 30 97 58V150";
/** Same arch as a closed shape, for clipping portraits. */
export const ARCH_CLIP = "polygon(0% 100%, 0% 38%, 3% 26%, 10% 16%, 22% 8%, 36% 3%, 50% 0%, 64% 3%, 78% 8%, 90% 16%, 97% 26%, 100% 38%, 100% 100%)";

export function archClip(): CSSProperties {
  return { clipPath: ARCH_CLIP };
}

export function ArchLine({ className, double = true }: { className?: string; double?: boolean }) {
  return (
    <svg viewBox="0 0 100 150" preserveAspectRatio="none" className={cn("pointer-events-none", className)} aria-hidden>
      <path d={ARCH} fill="none" stroke="var(--w-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {double && (
        <path d={ARCH} transform="translate(4 4.5) scale(0.92 0.97)" fill="none" stroke="var(--w-line)" strokeWidth="0.6" opacity="0.7" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

export function Lotus({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 80" className={cn("pointer-events-none", className)} style={style} aria-hidden>
      <g fill="none" stroke="var(--w-line)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <path d="M60 8C70 22 70 44 60 62C50 44 50 22 60 8Z" />
        <path d="M60 62C52 46 40 34 26 30C28 46 40 58 60 62Z" />
        <path d="M60 62C68 46 80 34 94 30C92 46 80 58 60 62Z" />
        <path d="M60 62C46 56 30 54 12 58C26 66 42 68 60 62Z" />
        <path d="M60 62C74 56 90 54 108 58C94 66 78 68 60 62Z" />
        <path d="M20 72H100M38 77H82" />
      </g>
    </svg>
  );
}

/** Chhatri (domed pavilion) on a plinth, single line. */
export function Chhatri({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 220" className={cn("pointer-events-none", className)} aria-hidden>
      <g fill="none" stroke="var(--w-line)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <path d="M100 8V20M96 14H104" />
        <path d="M100 20C80 30 62 50 60 76H140C138 50 120 30 100 20Z" />
        <path d="M48 76H152L146 88H54Z" />
        <path d="M60 88V170M140 88V170M100 88V170" />
        <path d="M60 170V126C60 108 70 98 80 94C90 98 100 108 100 126" opacity="0.9" />
        <path d="M100 126C100 108 110 98 120 94C130 98 140 108 140 126V170" opacity="0.9" />
        <path d="M40 170H160V182H40ZM28 182H172V196H28ZM14 196H186" />
        <path d="M44 76C44 66 52 62 56 64M156 76C156 66 148 62 144 64" />
      </g>
    </svg>
  );
}

/** 1px foil line with a small lozenge at its centre. */
export function FoilDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3", className)} aria-hidden>
      <span className="wzi-foil h-px flex-1" />
      <span className="size-1.5 rotate-45 border border-[var(--w-line)]" />
      <span className="wzi-foil h-px flex-1" />
    </div>
  );
}

/** Fine corner ornament (top-left orientation; rotate for the others). */
export function Corner({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("pointer-events-none", className)} style={style} aria-hidden>
      <g fill="none" stroke="var(--w-line)" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <path d="M2 38V2H38" />
        <path d="M7 38V7H38" opacity="0.6" />
        <path d="M7 16C12 16 16 12 16 7" />
        <circle cx="7" cy="7" r="1.6" fill="var(--w-line)" stroke="none" />
      </g>
    </svg>
  );
}

const CORNER_POS = ["left-2 top-2", "right-2 top-2 rotate-90", "right-2 bottom-2 rotate-180", "left-2 bottom-2 -rotate-90"];

export function Corners({ className }: { className?: string }) {
  return (
    <>
      {CORNER_POS.map((pos) => (
        <Corner key={pos} className={cn("absolute size-8 sm:size-10", pos, className)} />
      ))}
    </>
  );
}

/** Blind-embossed initials in a slim arch seal (no ink, only light and shadow). */
export function EmbossMonogram({ a, b, className }: { a: string; b: string; className?: string }) {
  const first = (s: string) => Array.from(s.trim())[0] ?? "";
  return (
    <div className={cn("wzi-emboss-seal w-display relative grid place-items-center", className)} aria-hidden>
      <span className="wzi-emboss-text">
        {first(a)}
        <span className="mx-[0.12em] text-[0.55em]">&amp;</span>
        {first(b)}
      </span>
    </div>
  );
}
