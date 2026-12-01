import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Lavender Dreams artwork: rendered estate photographs plus original SVG lavender, ribbon and moon line drawings. */

export const LAV = {
  field: {
    src: "/templates/lavender/field.webp",
    m: "/templates/lavender/field-m.webp",
    w: 1920,
    h: 1200,
  },
  path: {
    src: "/templates/lavender/path.webp",
    m: "/templates/lavender/path-m.webp",
    w: 1920,
    h: 1200,
  },
  night: {
    src: "/templates/lavender/night.webp",
    m: "/templates/lavender/night-m.webp",
    w: 1920,
    h: 1200,
  },
  closeup: {
    src: "/templates/lavender/closeup.webp",
    m: null,
    w: 1600,
    h: 1000,
  },
} as const;

type SvgProps = { className?: string; style?: CSSProperties };

/** Decorative photograph (aria-hidden) with a portrait variant for small screens. */
export function Photo({
  kind,
  className,
  style,
  eager,
}: {
  kind: keyof typeof LAV;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  const a = LAV[kind];
  return (
    <picture>
      {a.m && (
        <source
          media="(max-width: 767px)"
          srcSet={a.m}
          width={900}
          height={1400}
        />
      )}
      <img
        src={a.src}
        width={a.w}
        height={a.h}
        alt=""
        aria-hidden
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
}

/** Bud positions along a sprig (deterministic): [y, side, size]. */
const BUDS: [number, -1 | 1, number][] = Array.from({ length: 18 }, (_, i) => [
  8 + i * 4.6,
  i % 2 === 0 ? -1 : 1,
  i < 3 ? 2.2 : i < 8 ? 3 : 3.6,
]);

/** A single lavender sprig: a slender stem with many small flower buds clustered toward the tip. */
export function Sprig({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 40 160"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M21 158C20 120 22 90 20 6"
        stroke="#7E8A6E"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M20.6 130c-6-4-9-10-10-16M20.8 118c5-3 8-8 9-14"
        stroke="#7E8A6E"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      {BUDS.map(([y, side, r], i) => (
        <ellipse
          key={i}
          cx={20.4 + side * (r * 0.75)}
          cy={y}
          rx={r * 0.62}
          ry={r}
          transform={`rotate(${side * 28} ${20.4 + side * (r * 0.75)} ${y})`}
          fill={i % 3 === 0 ? "#BCA4DA" : i % 3 === 1 ? "#9A7CC0" : "#76549C"}
        />
      ))}
    </svg>
  );
}

/** A small bundle of lavender tied with a ribbon bow. */
export function Bundle({ className, style }: SvgProps) {
  const sprigs = [-14, -7, 0, 7, 14];
  return (
    <svg
      viewBox="0 0 120 180"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      {sprigs.map((r, i) => (
        <g key={i} transform={`rotate(${r} 60 150)`}>
          <path
            d="M60 175C59 130 61 90 60 18"
            stroke="#7E8A6E"
            strokeWidth="1.4"
            fill="none"
          />
          {BUDS.slice(0, 14).map(([y, side, s], j) => (
            <ellipse
              key={j}
              cx={60 + side * s * 0.75}
              cy={16 + y * 0.9}
              rx={s * 0.6}
              ry={s}
              transform={`rotate(${side * 26} ${60 + side * s * 0.75} ${16 + y * 0.9})`}
              fill={(i + j) % 2 ? "#9A7CC0" : "#BCA4DA"}
            />
          ))}
        </g>
      ))}
      <path
        d="M48 132c12 6 12 6 24 0M60 134c-14-12-26-8-22 2 3 6 14 2 22-2zm0 0c14-12 26-8 22 2-3 6-14 2-22-2zm0 0-12 22m12-22 10 24"
        stroke="#D4B77C"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A thin gold crescent moon (outline + soft fill). */
export function Crescent({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M26 4a16 16 0 1 0 10 26A13 13 0 0 1 26 4z"
        fill="#D4B77C"
        fillOpacity=".22"
        stroke="#D4B77C"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/** A single warm firefly glow dot. */
export function Glow({ className, style }: SvgProps) {
  return (
    <span
      className={cn("wzl-glow inline-block rounded-full", className)}
      style={style}
      aria-hidden
    />
  );
}

/** Deterministic firefly field: [left %, top %, size px, delay s, duration s]. */
const FLIES: [number, number, number, number, number][] = [
  [6, 72, 4, 0, 9],
  [12, 58, 3, 2.4, 11],
  [18, 84, 5, 1.1, 10],
  [24, 66, 3, 4.2, 12],
  [31, 78, 4, 0.6, 9.5],
  [37, 62, 3, 3.3, 13],
  [43, 88, 5, 5.1, 10.5],
  [49, 70, 3, 1.8, 11.5],
  [55, 81, 4, 2.9, 9],
  [61, 64, 3, 0.3, 12.5],
  [67, 86, 5, 4.6, 10],
  [72, 73, 3, 1.4, 11],
  [78, 60, 4, 3.8, 13.5],
  [84, 79, 3, 0.9, 9.8],
  [89, 68, 5, 2.2, 12],
  [94, 85, 3, 5.6, 10.8],
  [28, 92, 3, 6.2, 11.2],
  [64, 94, 4, 3.1, 12.2],
];

/** ~18 warm fireflies drifting and fading (static and faint under reduced motion). */
export function Fireflies({ className }: { className?: string }) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0", className)}
      aria-hidden
    >
      {FLIES.map(([x, y, s, d, t], i) => (
        <Glow
          key={i}
          className="wzl-fly absolute"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: s,
            height: s,
            animationDelay: `-${d}s`,
            animationDuration: `${t}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Divider: two small sprigs laid horizontally either side of a crescent. */
export function SprigDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)} aria-hidden>
      <Sprig className="h-14 w-4 rotate-[-90deg]" />
      <span className="h-px w-10 bg-[var(--w-line)]" />
      <Crescent className="size-4" />
      <span className="h-px w-10 bg-[var(--w-line)]" />
      <Sprig className="h-14 w-4 rotate-90" />
    </div>
  );
}

/** Corner ornament for stationery: two crossed sprigs. Rotate/flip per corner. */
export function SprigCorner({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M4 34V4h30"
        stroke="#D4B77C"
        strokeWidth="1"
        fill="none"
        opacity=".8"
      />
      {[
        [10, 70, -20],
        [24, 74, -60],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(0.3)`}>
          <path
            d="M20 158C20 120 22 90 20 6"
            stroke="#7E8A6E"
            strokeWidth="2"
            fill="none"
          />
          {BUDS.slice(4).map(([by, side, s], j) => (
            <ellipse
              key={j}
              cx={20 + side * s * 0.75}
              cy={by}
              rx={s * 0.6}
              ry={s}
              fill={j % 2 ? "#9A7CC0" : "#BCA4DA"}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
