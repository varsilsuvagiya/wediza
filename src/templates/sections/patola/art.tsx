import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import {
  bandTile,
  motifs,
  motifSize,
  pixelPaths,
  steppedDiamondClip,
  steppedDiamondSvg,
  type BandRoles,
  type CellRole,
  type MotifName,
} from "./motifs";

/**
 * Patola artwork. Original vector drawings built on the ikat grid; every colour is a palette
 * variable, so the artwork follows the template palette and any per-project palette change.
 */

export const roleFill: Record<CellRole, string> = {
  r: "var(--w-accent)",
  g: "var(--w-accent2)",
  i: "var(--w-text)",
  y: "var(--w-line)",
  w: "var(--w-surface)",
};

const roles = Object.keys(roleFill) as CellRole[];
const motifCache = new Map<MotifName, Partial<Record<CellRole, string>>>();
const motifPaths = (name: MotifName) => {
  let p = motifCache.get(name);
  if (!p) motifCache.set(name, (p = pixelPaths(motifs[name])));
  return p;
};

/** One motif on its grid. `flip` mirrors it (e.g. a parrot facing left). */
export function Motif({
  name,
  className,
  flip,
  style,
}: {
  name: MotifName;
  className?: string;
  flip?: boolean;
  style?: CSSProperties;
}) {
  const { w, h } = motifSize(name);
  const paths = motifPaths(name);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      style={style}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <g transform={flip ? `translate(${w} 0) scale(-1 1)` : undefined}>
        {roles.map((r) =>
          paths[r] ? <path key={r} d={paths[r]} fill={roleFill[r]} /> : null,
        )}
      </g>
    </svg>
  );
}

const BAND_SEQ: MotifName[] = ["ratan", "popat", "phul", "kunjar"];
const bandCache = new Map<
  string,
  { w: number; h: number; paths: Partial<Record<CellRole, string>> }
>();
function band(r: BandRoles) {
  const key = `${r.top}${r.bottom}`;
  let b = bandCache.get(key);
  if (!b) {
    const t = bandTile(BAND_SEQ, r);
    bandCache.set(key, (b = { w: t.w, h: t.h, paths: pixelPaths(t.map) }));
  }
  return b;
}

/** Colour pairs for border bands; booklet pages rotate through them. */
export const bandTones: BandRoles[] = [
  { top: "r", bottom: "i" },
  { top: "i", bottom: "g" },
  { top: "g", bottom: "r" },
];

/**
 * Patola border band: stripes with ikat teeth around a row of jewel squares, parrots, flowers and
 * elephants. One repeat is defined once and reused; "slice" keeps cells square at any width.
 * Give it a height (e.g. h-16); it fills the width.
 */
export function PatolaBand({
  className,
  tone = bandTones[0],
  style,
}: {
  className?: string;
  tone?: BandRoles;
  style?: CSSProperties;
}) {
  const id = useId();
  const b = band(tone);
  const repeats = 10;
  return (
    <svg
      viewBox={`0 0 ${b.w * repeats} ${b.h}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("block", className)}
      style={style}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <defs>
        <g id={id}>
          {roles.map((r) =>
            b.paths[r] ? (
              <path key={r} d={b.paths[r]} fill={roleFill[r]} />
            ) : null,
          )}
        </g>
      </defs>
      {Array.from({ length: repeats }, (_, k) => (
        <use key={k} href={`#${id}`} x={k * b.w} />
      ))}
    </svg>
  );
}

/** Stepped (ikat) diamond polygon points / clip-path in a 0..100 box, scaled about the centre by `k`. */
export const diamondPoints = steppedDiamondSvg;
export const diamondClip = steppedDiamondClip;

/**
 * The hero medallion: a stepped diamond in ivory silk with a ruby ikat ring and gold threads,
 * flanked by parrots above and elephants below (the Popat-Kunjar layout of Patola fields).
 */
export function DiamondFrame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <polygon
        points={diamondPoints(8)}
        fill="var(--w-surface)"
        stroke="var(--w-line)"
        strokeWidth="0.5"
      />
      <polygon points={diamondPoints(8, 0.92)} fill="var(--w-accent)" />
      <polygon points={diamondPoints(8, 0.875)} fill="var(--w-surface)" />
      <polygon
        points={diamondPoints(8, 0.84)}
        fill="none"
        stroke="var(--w-line)"
        strokeWidth="0.45"
      />
      <polygon
        points={diamondPoints(8, 0.81)}
        fill="none"
        stroke="var(--w-text)"
        strokeWidth="0.2"
        strokeDasharray="1 1"
        opacity="0.5"
      />
      {/* Gold jewels at the four points */}
      {[
        [50, 3.2],
        [96.8, 50],
        [50, 96.8],
        [3.2, 50],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x - 1.6}
          y={y - 1.6}
          width="3.2"
          height="3.2"
          transform={`rotate(45 ${x} ${y})`}
          fill="var(--w-line)"
        />
      ))}
      <svg
        x="3"
        y="5"
        width="17"
        height="15"
        viewBox="0 0 12 10"
        shapeRendering="crispEdges"
      >
        <MotifPaths name="popat" />
      </svg>
      <svg
        x="80"
        y="5"
        width="17"
        height="15"
        viewBox="0 0 12 10"
        shapeRendering="crispEdges"
      >
        <g transform="translate(12 0) scale(-1 1)">
          <MotifPaths name="popat" />
        </g>
      </svg>
      <svg
        x="2"
        y="81"
        width="19"
        height="14"
        viewBox="0 0 14 10"
        shapeRendering="crispEdges"
      >
        <MotifPaths name="kunjar" />
      </svg>
      <svg
        x="79"
        y="81"
        width="19"
        height="14"
        viewBox="0 0 14 10"
        shapeRendering="crispEdges"
      >
        <g transform="translate(14 0) scale(-1 1)">
          <MotifPaths name="kunjar" />
        </g>
      </svg>
    </svg>
  );
}

function MotifPaths({ name }: { name: MotifName }) {
  const paths = motifPaths(name);
  return (
    <>
      {roles.map((r) =>
        paths[r] ? <path key={r} d={paths[r]} fill={roleFill[r]} /> : null,
      )}
    </>
  );
}

/** All-over ikat lattice: small stepped diamonds in gold thread. Sits behind content. */
export function LatticeBg({
  className,
  opacity = 0.18,
}: {
  className?: string;
  opacity?: number;
}) {
  const id = useId();
  return (
    <svg className={cn("pointer-events-none", className)} aria-hidden>
      <defs>
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M22 4h2v2h2v2h2v2h-2v2h-2v2h-2v-2h-2v-2h-2V8h2V6h2z"
            fill="var(--w-line)"
          />
          <rect
            x="21"
            y="9"
            width="4"
            height="2"
            fill="var(--w-accent)"
            opacity="0.7"
          />
          <path
            d="M0 0h2v2H0zM42 0h2v2h-2zM0 42h2v2H0zM42 42h2v2h-2z"
            fill="var(--w-accent2)"
          />
          <path
            d="M2 22h40"
            stroke="var(--w-line)"
            strokeWidth="0.6"
            strokeDasharray="2 4"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </svg>
  );
}

/**
 * Two threads (ruby and green) plaited into one, with a jewel knot at the centre.
 * Horizontal by default; rotate it for vertical layouts.
 */
export function WovenKnot({ className }: { className?: string }) {
  // The waves cross at x = 0, 30, 60, 90, 120.
  const wave = (phase: number, from = 0, to = 120) => {
    const pts: string[] = [];
    for (let x = from; x <= to; x += 2)
      pts.push(
        `${x} ${(20 + Math.sin((x / 120) * Math.PI * 4 + phase) * 9).toFixed(2)}`,
      );
    return `M${pts.join(" L")}`;
  };
  const thread = {
    fill: "none",
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
  };
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden>
      <path d={wave(Math.PI)} stroke="var(--w-accent2)" {...thread} />
      <path d={wave(0)} stroke="var(--w-accent)" {...thread} />
      {/* Green passes back over ruby at alternate crossings, so the two read as plaited. */}
      {[
        [22, 38],
        [82, 98],
      ].map(([a, b]) => (
        <path
          key={a}
          d={wave(Math.PI, a, b)}
          stroke="var(--w-accent2)"
          {...thread}
        />
      ))}
      <rect
        x="53"
        y="13"
        width="14"
        height="14"
        transform="rotate(45 60 20)"
        fill="var(--w-surface)"
        stroke="var(--w-line)"
        strokeWidth="1.2"
      />
      <rect
        x="56.5"
        y="16.5"
        width="7"
        height="7"
        transform="rotate(45 60 20)"
        fill="var(--w-accent)"
      />
      <rect
        x="58.6"
        y="18.6"
        width="2.8"
        height="2.8"
        transform="rotate(45 60 20)"
        fill="var(--w-line)"
      />
    </svg>
  );
}

/** A row of silk tassels hanging from a band; they sway gently (off with reduced motion). */
export function Tassels({
  count = 26,
  className,
}: {
  count?: number;
  className?: string;
}) {
  const colours = [
    "var(--w-accent)",
    "var(--w-line)",
    "var(--w-accent2)",
    "var(--w-line)",
  ];
  return (
    <div className={cn("flex justify-between px-[2%]", className)} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 12 46"
          className={cn(
            "wzp-tassel h-12 w-3 sm:h-14",
            i % 2 === 1 && "hidden sm:block",
          )}
          style={{ animationDelay: `${-(i % 7) * 0.55}s` }}
        >
          <line
            x1="6"
            y1="0"
            x2="6"
            y2="16"
            stroke="var(--w-line)"
            strokeWidth="0.8"
          />
          <circle cx="6" cy="17" r="2.2" fill="var(--w-bg)" />
          <rect
            x="4.2"
            y="20"
            width="3.6"
            height="3.6"
            transform="rotate(45 6 21.8)"
            fill={colours[i % colours.length]}
          />
          <path
            d="M6 24 L1.5 44 M6 24 L3.5 45 M6 24 L6 46 M6 24 L8.5 45 M6 24 L10.5 44"
            stroke={colours[(i + 1) % colours.length]}
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}

/** Ikat "teeth": the feathered edge where two dyed colours meet. Horizontal strip. */
export function Teeth({
  className,
  a = "var(--w-accent)",
  b = "var(--w-text)",
}: {
  className?: string;
  a?: string;
  b?: string;
}) {
  return (
    <div
      className={cn("h-2", className)}
      style={{
        background: `linear-gradient(90deg, ${a} 0 50%, transparent 50%) 0 0 / 8px 50% repeat-x, linear-gradient(90deg, transparent 0 50%, ${b} 50%) 0 100% / 8px 50% repeat-x`,
      }}
      aria-hidden
    />
  );
}
