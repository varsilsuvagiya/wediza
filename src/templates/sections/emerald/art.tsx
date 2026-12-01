import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Emerald Mahal artwork: original vector drawings on Mughal themes (pointed arches, inlay
 * flowers set in marble, lattice screens, the four-part garden). Colours are palette variables:
 * accent = emerald, accent2 = champagne gold, line = muted gold.
 */

/** Forest green: emerald deepened toward black. */
export const forest = "color-mix(in oklab, var(--w-accent) 72%, #000)";

/** Pointed Mughal arch in a 100 × 140 box (open at the bottom edge). */
export const ARCH =
  "M0 140V62C0 34 26 17 44 6Q48 3.5 50 0Q52 3.5 56 6C74 17 100 34 100 62V140Z";

/** An element clipped to the arch shape via an inline SVG mask image. */
export function archStyle(): CSSProperties {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 140' preserveAspectRatio='none'><path d='${ARCH}'/></svg>`;
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

/** Thin double gold outline of the arch, drawn over a framed element. */
export function ArchOutline({
  className,
  inset = 3,
  draw,
}: {
  className?: string;
  inset?: number;
  draw?: boolean;
}) {
  const k = (100 - inset * 2) / 100;
  return (
    <svg
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      className={cn("pointer-events-none", className)}
      aria-hidden
    >
      <path
        d={ARCH}
        fill="none"
        stroke="var(--w-accent2)"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        className={draw ? "wze-draw" : undefined}
        pathLength={1}
      />
      <path
        d={ARCH}
        transform={`translate(${inset} ${inset * 1.4}) scale(${k} ${(140 - inset * 1.4) / 140})`}
        fill="none"
        stroke="var(--w-line)"
        strokeWidth="0.6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Inlay flower (pietra dura): emerald petals, forest heart, gold stem and leaves. */
export function InlayFlower({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg viewBox="0 0 60 80" className={className} style={style} aria-hidden>
      <path
        d="M30 78V40"
        stroke="var(--w-accent2)"
        strokeWidth="1.4"
        fill="none"
      />
      <path
        d="M30 66c-8-2-14-8-15-15 8 1 13 6 15 15zM30 58c8-2 13-7 14-14-8 1-12 6-14 14z"
        fill="none"
        stroke="var(--w-accent2)"
        strokeWidth="1.1"
      />
      <path
        d="M30 66c-6-3-10-7-12-12M30 58c6-3 9-7 11-11"
        stroke="var(--w-accent2)"
        strokeWidth="0.5"
        fill="none"
      />
      <g transform="translate(30 24)">
        {petals.map((a) => (
          <ellipse
            key={a}
            cx="0"
            cy="-11"
            rx="4.6"
            ry="10"
            transform={`rotate(${a})`}
            fill={a % 90 === 0 ? "var(--w-accent)" : forest}
            stroke="var(--w-accent2)"
            strokeWidth="0.5"
          />
        ))}
        <circle r="5.5" fill="var(--w-accent2)" />
        <circle r="2.6" fill={forest} />
      </g>
    </svg>
  );
}

/** Horizontal inlay vine with leaves and buds; a divider. */
export function Vine({
  className,
  draw,
}: {
  className?: string;
  draw?: boolean;
}) {
  const leaves = [16, 40, 64, 136, 160, 184];
  return (
    <svg viewBox="0 0 200 24" className={cn("mx-auto", className)} aria-hidden>
      <path
        d="M4 12C30 2 50 22 76 12S100 4 100 12s-4 10 24 0 44 10 72 0"
        fill="none"
        stroke="var(--w-accent2)"
        strokeWidth="1"
        pathLength={1}
        className={draw ? "wze-draw" : undefined}
      />
      {leaves.map((x, i) => (
        <ellipse
          key={x}
          cx={x}
          cy={i % 2 ? 16 : 8}
          rx="5"
          ry="2.2"
          transform={`rotate(${i % 2 ? 25 : -25} ${x} ${i % 2 ? 16 : 8})`}
          fill="var(--w-accent)"
          opacity="0.85"
        />
      ))}
      <g transform="translate(100 12)">
        <rect
          x="-4"
          y="-4"
          width="8"
          height="8"
          transform="rotate(45)"
          fill="var(--w-accent)"
          stroke="var(--w-accent2)"
          strokeWidth="0.8"
        />
        <circle r="1.4" fill="var(--w-accent2)" />
      </g>
    </svg>
  );
}

/** Faceted emerald (octagonal step cut) carrying the couple's initials. */
export function EmeraldSeal({
  a,
  b,
  className,
}: {
  a: string;
  b: string;
  className?: string;
}) {
  const first = (s: string) => Array.from(s.trim())[0] ?? "";
  return (
    <div
      className={cn("relative grid place-items-center", className)}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <polygon
          points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30"
          fill="var(--w-accent)"
          stroke="var(--w-accent2)"
          strokeWidth="2"
        />
        <polygon
          points="36,16 64,16 84,36 84,64 64,84 36,84 16,64 16,36"
          fill={forest}
        />
        <polygon
          points="40,24 60,24 76,40 76,60 60,76 40,76 24,60 24,40"
          fill="var(--w-accent)"
          stroke="var(--w-accent2)"
          strokeWidth="0.6"
        />
        <path
          d="M30 4L36 16M70 4L64 16M96 30L84 36M96 70L84 64M70 96L64 84M30 96L36 84M4 70L16 64M4 30L16 36"
          stroke="var(--w-accent2)"
          strokeWidth="0.6"
          opacity="0.7"
        />
        <path
          d="M40 24L46 30"
          stroke="#fff"
          strokeOpacity="0.35"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span
        className="w-display relative leading-none"
        style={{ color: "var(--w-accent2)" }}
      >
        {first(a)}
        {first(b)}
      </span>
    </div>
  );
}

/** Lattice screen (jaali): eight-point stars in a square grid. */
export function Jaali({
  className,
  opacity = 0.5,
  stroke = "var(--w-accent2)",
}: {
  className?: string;
  opacity?: number;
  stroke?: string;
}) {
  const id = useId();
  return (
    <svg className={cn("pointer-events-none", className)} aria-hidden>
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M14 3l3 8 8 3-8 3-3 8-3-8-8-3 8-3z M0 0l6 6M28 0l-6 6M0 28l6-6M28 28l-6-6"
            fill="none"
            stroke={stroke}
            strokeWidth="0.8"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </svg>
  );
}

/** Four-part Mughal garden (charbagh) seen from above; the venue sits where the channels meet. */
export function Charbagh({ className }: { className?: string }) {
  const beds = [
    [10, 10],
    [56, 10],
    [10, 56],
    [56, 56],
  ];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <rect
        x="1"
        y="1"
        width="98"
        height="98"
        fill="var(--w-surface)"
        stroke="var(--w-accent2)"
        strokeWidth="0.8"
      />
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        fill="none"
        stroke="var(--w-line)"
        strokeWidth="0.4"
      />
      {beds.map(([x, y]) => (
        <g key={`${x}${y}`}>
          <rect
            x={x}
            y={y}
            width="34"
            height="34"
            fill="color-mix(in oklab, var(--w-accent) 14%, var(--w-surface))"
            stroke="var(--w-accent2)"
            strokeWidth="0.5"
          />
          <path
            d={`M${x + 17} ${y + 4}v26M${x + 4} ${y + 17}h26`}
            stroke="color-mix(in oklab, var(--w-accent) 35%, var(--w-surface))"
            strokeWidth="0.6"
          />
          {[
            [6, 6],
            [28, 6],
            [6, 28],
            [28, 28],
          ].map(([dx, dy]) => (
            <circle
              key={`${dx}${dy}`}
              cx={x + dx}
              cy={y + dy}
              r="2.6"
              fill="var(--w-accent)"
            />
          ))}
        </g>
      ))}
      {/* Water channels */}
      <rect
        x="45.5"
        y="4"
        width="9"
        height="92"
        fill="color-mix(in oklab, var(--w-accent) 22%, #9fc9c0)"
        opacity="0.7"
      />
      <rect
        x="4"
        y="45.5"
        width="92"
        height="9"
        fill="color-mix(in oklab, var(--w-accent) 22%, #9fc9c0)"
        opacity="0.7"
      />
      <path
        d="M50 6v88M6 50h88"
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="0.4"
        strokeDasharray="2 2"
      />
      {/* Central pavilion */}
      <rect
        x="41"
        y="41"
        width="18"
        height="18"
        fill="var(--w-accent)"
        stroke="var(--w-accent2)"
        strokeWidth="1"
        transform="rotate(45 50 50)"
      />
      <circle cx="50" cy="50" r="3.2" fill="var(--w-accent2)" />
    </svg>
  );
}
