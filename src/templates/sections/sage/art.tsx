import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { photoTreatment, safeUrl } from "../../engine/style";
import type { WeddingData } from "../../engine/types";

/** Rendered material artwork (scripts/render/render-sage.mjs). */
export const SILK = {
  ivory: { d: "/templates/sage/silk.webp", m: "/templates/sage/silk-m.webp" },
  sage: {
    d: "/templates/sage/silk-sage.webp",
    m: "/templates/sage/silk-sage-m.webp",
  },
};
export const RIBBON = "/templates/sage/ribbon.webp";

/** Full-bleed silk background (decorative). Portrait screens get the portrait render. */
export function Silk({
  tone = "ivory",
  eager,
  className,
}: {
  tone?: keyof typeof SILK;
  eager?: boolean;
  className?: string;
}) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={SILK[tone].m} />
      <img
        src={SILK[tone].d}
        alt=""
        aria-hidden
        width={1920}
        height={1200}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", className)}
      />
    </picture>
  );
}

// ───────────── fine botanical line art (one hairline weight, olive mist) ─────────────

type Pt = [number, number];
const q = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1],
];
const r = (n: number) => Math.round(n * 10) / 10;

/** One olive leaf: a slim pointed ellipse from `p` at `angle` (deg), with a midrib. */
function leaf(p: Pt, angle: number, len: number) {
  const a = (angle * Math.PI) / 180;
  const tip: Pt = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len];
  const w = len * 0.24;
  const nx = -Math.sin(a) * w,
    ny = Math.cos(a) * w;
  const m: Pt = [(p[0] + tip[0]) / 2, (p[1] + tip[1]) / 2];
  return {
    outline: `M${r(p[0])} ${r(p[1])}Q${r(m[0] + nx)} ${r(m[1] + ny)} ${r(tip[0])} ${r(tip[1])}Q${r(m[0] - nx)} ${r(m[1] - ny)} ${r(p[0])} ${r(p[1])}Z`,
    rib: `M${r(p[0])} ${r(p[1])}L${r(m[0] + (tip[0] - m[0]) * 0.6)} ${r(m[1] + (tip[1] - m[1]) * 0.6)}`,
  };
}

/** Olive branch paths along a gentle curve (deterministic, server-rendered). */
function branch(count: number) {
  const A: Pt = [6, 92],
    C: Pt = [60, 40],
    B: Pt = [190, 14];
  const stem = `M${A[0]} ${A[1]}Q${C[0]} ${C[1]} ${B[0]} ${B[1]}`;
  const leaves: { outline: string; rib: string }[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.12 + (i / count) * 0.84;
    const p = q(A, C, B, t);
    const p2 = q(A, C, B, t + 0.01);
    const dir = (Math.atan2(p2[1] - p[1], p2[0] - p[0]) * 180) / Math.PI;
    const len = 26 - t * 12;
    leaves.push(leaf(p, dir - 52 + (i % 3) * 4, len));
    leaves.push(leaf(p, dir + 48 - (i % 2) * 5, len * 0.92));
  }
  leaves.push(leaf(B, -18, 16));
  return { stem, leaves };
}
const BRANCH = branch(7);
const SPRIG = branch(4);

/** Fine olive branch (decorative). `draw` animates the line in when it scrolls into view. */
export function OliveBranch({
  className,
  style,
  draw = true,
  flip,
}: {
  className?: string;
  style?: CSSProperties;
  draw?: boolean;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 200 104"
      className={cn("wzs-line", draw && "wzs-draw", className)}
      style={{ ...(flip ? { transform: "scaleX(-1)" } : null), ...style }}
      aria-hidden
      focusable="false"
    >
      <path d={BRANCH.stem} pathLength={1} />
      {BRANCH.leaves.map((l, i) => (
        <g key={i}>
          <path d={l.outline} pathLength={1} />
          <path d={l.rib} pathLength={1} className="wzs-rib" />
        </g>
      ))}
    </svg>
  );
}

/** Centred divider: a hairline, a small sprig, a hairline. */
export function SprigDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex items-center justify-center gap-4", className)}
      aria-hidden
    >
      <span className="h-px w-12 bg-[var(--wzs-champagne)] sm:w-20" />
      <svg
        viewBox="0 0 200 104"
        className="wzs-line wzs-draw h-6 w-12"
        focusable="false"
      >
        <path d={SPRIG.stem} pathLength={1} />
        {SPRIG.leaves.map((l, i) => (
          <path key={i} d={l.outline} pathLength={1} />
        ))}
      </svg>
      <span className="h-px w-12 bg-[var(--wzs-champagne)] sm:w-20" />
    </div>
  );
}

/** Single sage leaf, used as a timeline node. */
export function Leaf({ className }: { className?: string }) {
  const l = leaf([2, 12], -35, 20);
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("wzs-leaf", className)}
      aria-hidden
      focusable="false"
    >
      <path d={l.outline} />
      <path d={l.rib} fill="none" />
    </svg>
  );
}

/** Blind-embossed initials on paper: "A · M" with a champagne hairline ring. */
export function Monogram({
  a,
  b,
  className,
}: {
  a: string;
  b: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "wzs-monogram relative mx-auto grid aspect-square place-items-center rounded-full",
        className,
      )}
      aria-hidden
    >
      <span className="w-display wzs-emboss flex items-baseline gap-[0.18em] leading-none">
        <span>{a}</span>
        <span className="text-[0.42em] text-[var(--wzs-gold)] italic">
          &amp;
        </span>
        <span>{b}</span>
      </span>
    </div>
  );
}

/** Narrow satin ribbon band (decorative). Vertical bands are rotated renders of the same asset. */
export function Ribbon({
  className,
  vertical,
}: {
  className?: string;
  vertical?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "wzs-ribbon pointer-events-none",
        vertical && "wzs-ribbon-v",
        className,
      )}
    />
  );
}

/** Small uppercase metadata label (Latin); Indic scripts keep their own case and spacing. */
export function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={cn("wzs-label", className)}>{children}</p>;
}

/**
 * A photograph in a linen mat (admin display treatment honoured; originals untouched). Without a
 * photo, a quiet paper panel with the couple's initials and a sprig, never a stock person.
 */
export function Photo({
  data,
  src,
  alt = "",
  pos,
  eager,
  className,
  fallback,
}: {
  data: Pick<WeddingData, "photoTreatment">;
  src?: string | null;
  alt?: string;
  pos?: string;
  eager?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const url = safeUrl(src);
  return (
    <div className={cn("wzs-photo relative overflow-hidden", className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
        <img
          src={url}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          data-treatment={photoTreatment(data, url, "original")}
          className="size-full object-cover"
          style={pos ? { objectPosition: pos } : undefined}
        />
      ) : (
        <div className="wzs-paper absolute inset-0 grid place-items-center">
          {fallback ?? (
            <OliveBranch className="w-1/2 max-w-48 opacity-90" draw={false} />
          )}
        </div>
      )}
    </div>
  );
}
