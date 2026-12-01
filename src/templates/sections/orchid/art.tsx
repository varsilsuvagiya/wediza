import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Orchid Elegance botanical system: original SVG white Phalaenopsis orchids. White blooms read on
 * pearl paper through layered white / ivory / soft-grey radial gradients and a soft natural drop
 * shadow; a tiny sage throat is the only colour in the flower. Stems, leaves and aerial roots are fine
 * sage lines; monograms and dividers are minimal champagne-gold outlines. Gradient and filter ids come
 * from useId (prefixed "wzo") so they never repeat on a page. `flat` drops gradients and the shadow for
 * print (Kankotri).
 */

export const C = {
  white: "#FFFFFF",
  ivory: "color-mix(in oklab, var(--w-bg) 70%, var(--w-surface))",
  grey: "color-mix(in oklab, var(--w-surface) 72%, var(--w-muted))",
  edge: "color-mix(in oklab, var(--w-muted) 38%, var(--w-surface))",
  sage: "var(--w-accent2)",
  deep: "var(--w-accent)",
  gold: "var(--w-line)",
};

export type Ink = { petal: string; lip: string; bud: string; shadow?: string };

const ink = (stroke: string, width = 1): CSSProperties => ({
  fill: "none",
  stroke,
  strokeWidth: width,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

/** Gradient + shadow defs for one SVG; returns fill references. */
function useInk(flat?: boolean) {
  const id = `wzo${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const p = `${id}p`;
  const l = `${id}l`;
  const b = `${id}b`;
  const s = `${id}s`;
  const defs = flat ? null : (
    <defs>
      {/* Petal: luminous white heart fading to porcelain and a cool grey rim (reads on white paper). */}
      <radialGradient id={p} cx="50%" cy="42%" r="62%">
        <stop offset="0" stopColor={C.white} />
        <stop offset="0.5" stopColor={C.white} />
        <stop offset="0.82" stopColor={C.ivory} />
        <stop offset="1" stopColor={C.grey} />
      </radialGradient>
      {/* Lip: champagne-gold throat with a whisper of sage. */}
      <radialGradient id={l} cx="50%" cy="25%" r="75%">
        <stop offset="0" stopColor="color-mix(in oklab, var(--w-line) 85%, #fff)" />
        <stop offset="0.45" stopColor="color-mix(in oklab, var(--w-line) 40%, #fff)" />
        <stop offset="1" stopColor={C.ivory} />
      </radialGradient>
      <linearGradient id={b} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={C.white} />
        <stop offset="1" stopColor={C.grey} />
      </linearGradient>
      {/* Soft natural shadow in the bloom's own (unit) scale; generous region so it never clips. */}
      <filter id={s} x="-60%" y="-60%" width="220%" height="230%" colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="0.05" stdDeviation="0.06" floodColor="#343630" floodOpacity="0.14" />
      </filter>
    </defs>
  );
  const k: Ink = flat
    ? { petal: C.white, lip: C.ivory, bud: C.white }
    : {
        petal: `url(#${p})`,
        lip: `url(#${l})`,
        bud: `url(#${b})`,
        shadow: `url(#${s})`,
      };
  return { defs, k };
}

/** Wrapper: decorative SVG with its own defs; children receive the fill references. */
export function Art({
  viewBox,
  className,
  style,
  flat,
  children,
}: {
  viewBox: string;
  className?: string;
  style?: CSSProperties;
  flat?: boolean;
  children: (k: Ink) => ReactNode;
}) {
  const { defs, k } = useInk(flat);
  return (
    <svg
      viewBox={viewBox}
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      {defs}
      {children(k)}
    </svg>
  );
}

/**
 * Front-view Phalaenopsis bloom (unit radius ~1, scaled by r): slim dorsal and lateral sepals,
 * two broad rounded petals, faint radiating veins, a three-lobed lip with a champagne throat and
 * fine tendrils, and the column at the centre. No hard outline: edges are a hairline in porcelain grey.
 */
export function Bloom({ k, x, y, r, rot = 0 }: { k: Ink; x: number; y: number; r: number; rot?: number }) {
  const edge = { stroke: C.edge, strokeWidth: 0.012, strokeOpacity: 0.55, fill: k.petal };
  const sepal = "M0 0C-.2-.12-.26-.55-.12-.86C-.06-.98.06-.98.12-.86C.26-.55.2-.12 0 0Z";
  const petal = "M.04-.02C.18-.36.56-.5.86-.36C1.06-.26 1.06.08.86.24C.6.42.2.3.04-.02Z";
  const veins = (flip: 1 | -1) => (
    <g transform={`scale(${flip} 1)`} style={ink(C.edge, 0.008)} opacity="0.45">
      <path d="M.08-.02C.32-.14.58-.2.86-.18" />
      <path d="M.08 0C.34-.02.6 0 .9.02" />
      <path d="M.08.02C.3.1.52.18.74.2" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`} filter={k.shadow}>
      {/* sepals: dorsal + two laterals, behind the petals */}
      <path d={sepal} style={edge} />
      <path d={sepal} transform="rotate(132)" style={edge} />
      <path d={sepal} transform="rotate(-132)" style={edge} />
      {/* broad petals */}
      <path d={petal} style={edge} />
      <path d={petal} transform="scale(-1 1)" style={edge} />
      {veins(1)}
      {veins(-1)}
      {/* lip: two side lobes, a mid lobe with tendrils, champagne throat */}
      <path d="M-.06.06C-.26 0-.34.2-.22.3C-.14.36-.08.24-.04.16Z" style={{ fill: k.lip, stroke: C.edge, strokeWidth: 0.01 }} />
      <path d="M.06.06C.26 0 .34.2 .22.3C.14.36 .08.24 .04.16Z" style={{ fill: k.lip, stroke: C.edge, strokeWidth: 0.01 }} />
      <path d="M0 .08C-.12.12-.14.32-.08.44C-.04.5.04.5.08.44C.14.32.12.12 0 .08Z" style={{ fill: k.lip, stroke: C.edge, strokeWidth: 0.01 }} />
      <path d="M-.05.46C-.12.54-.16.5-.18.44M.05.46C.12.54.16.5.18.44" style={ink(C.gold, 0.012)} />
      <path d="M-.03.14C-.01.2.01.2.03.14" style={ink("color-mix(in oklab, var(--w-line) 60%, var(--w-text))", 0.02)} />
      {/* column */}
      <ellipse cx="0" cy="0.02" rx="0.055" ry="0.08" style={{ fill: C.white, stroke: C.edge, strokeWidth: 0.01 }} />
      <circle cx="0" cy="0.07" r="0.022" style={{ fill: C.sage }} />
    </g>
  );
}

/** Side-view bloom: the front bloom foreshortened. */
export function SideBloom({
  k,
  x,
  y,
  r,
  rot = 0,
}: {
  k: Ink;
  x: number;
  y: number;
  r: number;
  rot?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(0.55 1)`}>
      <Bloom k={k} x={0} y={0} r={r} />
    </g>
  );
}

export function Bud({
  k,
  x,
  y,
  s = 1,
  rot = 0,
}: {
  k: Ink;
  x: number;
  y: number;
  s?: number;
  rot?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      filter={k.shadow}
    >
      <path d="M0 -10V-4" style={ink(C.sage, 0.9)} />
      <ellipse
        cx="0"
        cy="0"
        rx="4.2"
        ry="5.4"
        style={{ fill: k.bud, stroke: C.edge, strokeWidth: 0.6 }}
      />
      <path d="M0-5C-1.6-2-1.6 2 0 5" style={ink(C.edge, 0.4)} />
    </g>
  );
}

/** Broad orchid leaf (pointing right from 0,0), sage-tinted fill with a fine sage line. */
export function Leaf({
  x,
  y,
  s,
  rot = 0,
}: {
  x: number;
  y: number;
  s: number;
  rot?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M0 0C.2-.3.75-.32 1-.04C.72.26.22.24 0 0Z"
        style={{
          fill: "color-mix(in oklab, var(--w-accent2) 26%, var(--w-bg))",
          stroke: C.sage,
          strokeWidth: 0.012,
        }}
      />
      <path d="M0 0C.35-.04.7-.05.96-.04" style={ink(C.sage, 0.008)} />
    </g>
  );
}

/** Fine aerial roots hanging from a point. */
function Roots({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={ink(C.sage, 0.9)}>
      <path d="M0 0C-6 14 4 26-3 44" />
      <path d="M4 0C10 16 2 30 9 50" />
      <path d="M-3 2C-14 10-12 24-20 32" />
    </g>
  );
}

// Seven blooms cascading along an arching stem, buds at the tip (viewBox 0 0 300 620).
const STEM = "M30 30C120 40 210 110 222 220S190 420 150 520S120 590 128 612";
const CASCADE: [number, number, number, number][] = [
  [150, 82, 52, -8],
  [212, 152, 50, 6],
  [228, 242, 52, -4],
  [212, 330, 47, 10],
  [188, 408, 41, -6],
  [164, 476, 34, 4],
  [148, 532, 27, -10],
];

/** Large cascading orchid branch: leaves and roots at the base, seven blooms and buds. */
export function Branch({
  className,
  flat,
  style,
}: {
  className?: string;
  flat?: boolean;
  style?: CSSProperties;
}) {
  return (
    <Art viewBox="0 0 300 620" className={className} flat={flat} style={style}>
      {(k) => (
        <>
          <Leaf x={34} y={34} s={110} rot={150} />
          <Leaf x={34} y={34} s={96} rot={200} />
          <Leaf x={34} y={34} s={80} rot={110} />
          <Roots x={28} y={40} />
          <path d={STEM} style={ink(C.sage, 1.6)} />
          {CASCADE.map(([x, y, r, rot], i) =>
            i === 1 || i === 4 ? (
              <SideBloom key={i} k={k} x={x} y={y} r={r} rot={rot} />
            ) : (
              <Bloom key={i} k={k} x={x} y={y} r={r} rot={rot} />
            ),
          )}
          <Bud k={k} x={138} y={566} s={1.3} rot={-8} />
          <Bud k={k} x={130} y={592} s={1} rot={6} />
          <Bud k={k} x={128} y={612} s={0.75} />
        </>
      )}
    </Art>
  );
}

/** A single bloom, front view. */
export function SingleBloom({
  className,
  flat,
}: {
  className?: string;
  flat?: boolean;
}) {
  return (
    <Art viewBox="-60 -60 120 120" className={className} flat={flat}>
      {(k) => <Bloom k={k} x={0} y={0} r={50} />}
    </Art>
  );
}

/** Short stem of buds (story milestone marker / Kankotri programme). */
export function BudStem({
  className,
  flat,
}: {
  className?: string;
  flat?: boolean;
}) {
  return (
    <Art viewBox="0 0 30 50" className={className} flat={flat}>
      {(k) => (
        <>
          <path d="M6 2C18 10 22 24 16 48" style={ink(C.sage, 1)} />
          <Bud k={k} x={15} y={14} s={0.9} rot={30} />
          <Bud k={k} x={20} y={30} s={1.1} rot={-10} />
        </>
      )}
    </Art>
  );
}

/** Leaves with aerial roots in fine sage line (corner ornament). */
export function LeavesRoots({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      className={className}
      aria-hidden
      focusable="false"
    >
      <Leaf x={80} y={30} s={78} rot={-160} />
      <Leaf x={80} y={30} s={86} rot={-20} />
      <Leaf x={80} y={30} s={60} rot={-90} />
      <Roots x={80} y={34} s={1.4} />
    </svg>
  );
}

/** Minimal champagne-gold outline orchid (monogram / dividers). */
export function GoldOrchid({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const g = ink(C.gold, 0.035);
  return (
    <svg
      viewBox="-1.1 -1.1 2.2 2.2"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <g style={g}>
        <ellipse cx="0" cy="-0.52" rx="0.26" ry="0.48" />
        <ellipse
          cx="0"
          cy="-0.52"
          rx="0.26"
          ry="0.48"
          transform="rotate(128)"
        />
        <ellipse
          cx="0"
          cy="-0.52"
          rx="0.26"
          ry="0.48"
          transform="rotate(-128)"
        />
        <ellipse
          cx="0.5"
          cy="-0.08"
          rx="0.46"
          ry="0.4"
          transform="rotate(-12 0.5 -0.08)"
        />
        <ellipse
          cx="-0.5"
          cy="-0.08"
          rx="0.46"
          ry="0.4"
          transform="rotate(12 -0.5 -0.08)"
        />
        <path d="M0 .05C-.2 .05-.24 .3-.12 .44C-.06 .52 .06 .52 .12 .44C.24 .3 .2 .05 0 .05Z" />
      </g>
    </svg>
  );
}

/** Three small dividers: 1 gold orchid between rules, 2 a bud sprig, 3 three gold points. */
export function Divider({
  kind = 1,
  className,
}: {
  kind?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 24"
      className={cn("mx-auto block h-6 w-44", className)}
      aria-hidden
      focusable="false"
    >
      {kind === 1 && (
        <>
          <path d="M8 12H82M118 12H192" style={ink(C.gold, 0.8)} />
          <g transform="translate(100 12) scale(10)" style={ink(C.gold, 0.08)}>
            <ellipse cx="0" cy="-0.5" rx="0.25" ry="0.45" />
            <ellipse cx="0.48" cy="-0.05" rx="0.42" ry="0.36" />
            <ellipse cx="-0.48" cy="-0.05" rx="0.42" ry="0.36" />
            <path d="M0 .05C-.18 .05-.2 .3-.1 .42C-.04 .48 .04 .48 .1 .42C.2 .3 .18 .05 0 .05Z" />
          </g>
        </>
      )}
      {kind === 2 && (
        <>
          <path
            d="M20 12C60 12 80 8 100 12S150 16 180 12"
            style={ink(C.sage, 0.9)}
          />
          {[70, 100, 130].map((x, i) => (
            <ellipse
              key={x}
              cx={x}
              cy={i % 2 ? 7 : 16}
              rx="3"
              ry="4"
              style={{ fill: C.white, stroke: C.gold, strokeWidth: 0.7 }}
            />
          ))}
        </>
      )}
      {kind === 3 && (
        <>
          <path d="M30 12H86M114 12H170" style={ink(C.gold, 0.7)} />
          {[92, 100, 108].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="12"
              r={x === 100 ? 2 : 1.3}
              style={{ fill: C.gold }}
            />
          ))}
        </>
      )}
    </svg>
  );
}

/** Tall botanical drawing for the venue: a single stem with three blooms, buds, leaves and roots. */
export function BotanicalStem({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 220 440" className={className}>
      {(k) => (
        <>
          <path
            d="M110 420C104 320 96 240 112 170S170 70 160 30"
            style={ink(C.sage, 1.4)}
          />
          <Leaf x={110} y={410} s={100} rot={-170} />
          <Leaf x={110} y={410} s={110} rot={-15} />
          <Leaf x={110} y={410} s={70} rot={-100} />
          <Roots x={110} y={416} s={0.9} />
          <Bloom k={k} x={118} y={176} r={40} rot={-6} />
          <SideBloom k={k} x={150} y={104} r={32} rot={12} />
          <Bloom k={k} x={96} y={250} r={30} rot={8} />
          <Bud k={k} x={160} y={50} s={1.2} rot={12} />
          <Bud k={k} x={162} y={30} s={0.85} />
        </>
      )}
    </Art>
  );
}

/** Centred closing arrangement: two short sprays meeting under one bloom. */
export function Arrangement({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 140" className={className}>
      {(k) => (
        <>
          <Leaf x={160} y={110} s={110} rot={-170} />
          <Leaf x={160} y={110} s={110} rot={-10} />
          <path
            d="M160 108C120 100 80 80 50 62M160 108C200 100 240 80 270 62"
            style={ink(C.sage, 1.2)}
          />
          <SideBloom k={k} x={96} y={78} r={22} rot={-14} />
          <SideBloom k={k} x={224} y={78} r={22} rot={14} />
          <Bud k={k} x={56} y={62} s={0.9} rot={-50} />
          <Bud k={k} x={264} y={62} s={0.9} rot={50} />
          <Bloom k={k} x={160} y={70} r={36} />
        </>
      )}
    </Art>
  );
}

/** Small orchid icon (event cards). */
export function OrchidIcon({ className }: { className?: string }) {
  return <SingleBloom className={className} />;
}
