import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Rose Garden floral system: original SVG roses painted from layered translucent petals, softened
 * by a watercolour filter (feTurbulence + feDisplacementMap + a light blur) so edges bleed like
 * pigment on paper. Leaves and stems are fine ink lines in sage / deep green; rules in champagne.
 * Colours come from the palette (accent, accent2, muted, line) so the art follows the theme.
 * Filter ids come from useId so they never repeat on a page.
 */

/** Palette-derived pigments. Pink tones are decoration only, never text. */
export const C = {
  rose: "var(--w-accent)",
  deep: "color-mix(in oklab, var(--w-accent) 68%, var(--w-text))",
  soft: "color-mix(in oklab, var(--w-accent) 66%, #fff)",
  blush: "color-mix(in oklab, var(--w-accent) 44%, #fff)",
  sage: "var(--w-accent2)",
  green: "var(--w-muted)",
  line: "var(--w-line)",
};

const f = (fill: string, opacity = 1): CSSProperties => ({ fill, opacity });
const ink = (stroke: string, width = 1): CSSProperties => ({
  fill: "none",
  stroke,
  strokeWidth: width,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

/** Unit petal pointing up (length 1). */
const PETAL =
  "M0 0C-.5-.15-.72-.75-.28-.98C-.1-1.06.1-1.06.28-.98C.72-.75.5-.15 0 0Z";
/** Unit leaf pointing right (length 1). */
const LEAF = "M0 0C.25-.32.78-.36 1 0C.78.36.25.32 0 0Z";

/** Five distinct petal shapes (unit, pointing up) used for drifting petals and scatter. */
export const PETALS = [
  PETAL,
  "M0 0C-.6-.3-.5-.9 0-1C.5-.9.6-.3 0 0Z",
  "M0 0C-.7-.4-.4-1 .05-.95C.3-.75.1-.62.32-.5C.45-.25.2-.08 0 0Z",
  "M0 0C-.45-.2-.65-.7-.4-.95C-.2-.8 0-1 .15-.98C.55-.8.45-.2 0 0Z",
  "M0 0C-.3-.5-.55-.7-.25-1C0-.88.25-1 .3-.9C.5-.55.3-.3 0 0Z",
];

export function Rose({
  x,
  y,
  r,
  rot = 0,
  tone = 0,
}: {
  x: number;
  y: number;
  r: number;
  rot?: number;
  tone?: 0 | 1;
}) {
  const outer = tone ? C.blush : C.soft;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <circle r={r * 1.06} style={f(C.blush, 0.32)} />
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={`o${a}`}
          d={PETAL}
          transform={`rotate(${a}) scale(${r})`}
          style={f(outer, 0.62)}
        />
      ))}
      {[36, 108, 180, 252, 324].map((a) => (
        <path
          key={`m${a}`}
          d={PETAL}
          transform={`rotate(${a}) scale(${r * 0.74})`}
          style={f(C.soft, 0.6)}
        />
      ))}
      {[12, 132, 252].map((a) => (
        <path
          key={`i${a}`}
          d={PETAL}
          transform={`rotate(${a}) scale(${r * 0.5})`}
          style={f(C.rose, 0.5)}
        />
      ))}
      {[72, 192, 312].map((a) => (
        <path
          key={`c${a}`}
          d={PETAL}
          transform={`rotate(${a}) scale(${r * 0.3})`}
          style={f(C.rose, 0.7)}
        />
      ))}
      <path
        d={`M${-r * 0.14} ${r * 0.02}c0-${r * 0.12} ${r * 0.24}-${r * 0.14} ${r * 0.24} 0s-${r * 0.16} ${r * 0.1}-${r * 0.16}-${r * 0.02}`}
        style={ink(C.deep, Math.max(0.6, r / 40))}
        opacity={0.75}
      />
    </g>
  );
}

export function Bud({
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
      <path d="M0 0C-7-4-8-16 0-24C8-16 7-4 0 0Z" style={f(C.soft, 0.75)} />
      <path d="M0-2C-4-6-3-15 1-21C5-14 4-6 0-2Z" style={f(C.rose, 0.6)} />
      <path
        d="M0 0C-5 1-9-3-9-9C-5-6-2-4 0 0ZM0 0C5 1 9-3 9-9C5-6 2-4 0 0Z"
        style={f(C.sage, 0.7)}
      />
      <path d="M0 0v10" style={ink(C.green, 0.9 / s)} />
    </g>
  );
}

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
      <path d={LEAF} style={f(C.sage, 0.42)} />
      <path d={LEAF} style={ink(C.green, 0.9 / s)} />
      <path
        d="M0 0L.92 0M.3 0l.14-.12M.5 0l.13-.11M.3 0l.14.12M.5 0l.13.11"
        style={ink(C.green, 0.6 / s)}
      />
    </g>
  );
}

/** Watercolour filter defs (unique ids). */
function useWash() {
  const id = `wzr${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const defs = (
    <defs>
      <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.04"
          numOctaves="3"
          seed="11"
          result="n"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="n"
          scale="5"
          xChannelSelector="R"
          yChannelSelector="G"
          result="d"
        />
        <feGaussianBlur in="d" stdDeviation="0.7" />
      </filter>
    </defs>
  );
  return { defs, url: `url(#${id})` };
}

/** Wraps painted (filtered) flowers and crisp ink over them. `flat` skips the filter (print). */
export function Painted({
  viewBox,
  className,
  style,
  wash,
  inkLayer,
  flat,
}: {
  viewBox: string;
  className?: string;
  style?: CSSProperties;
  wash: ReactNode;
  inkLayer?: ReactNode;
  flat?: boolean;
}) {
  const w = useWash();
  return (
    <svg
      viewBox={viewBox}
      className={cn("block overflow-visible", className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {!flat && w.defs}
      <g filter={flat ? undefined : w.url}>{wash}</g>
      {inkLayer}
    </svg>
  );
}

const stem = (d: string, w = 1) => <path d={d} style={ink(C.green, w)} />;

/** Large hero arrangement: three roses, buds and leaves spilling from the top-right. */
export function HeroArrangement({ className }: { className?: string }) {
  return (
    <Painted
      viewBox="0 0 420 380"
      className={className}
      wash={
        <>
          <Leaf x={250} y={150} s={90} rot={160} />
          <Leaf x={330} y={170} s={80} rot={110} />
          <Leaf x={190} y={210} s={70} rot={140} />
          <Leaf x={380} y={260} s={60} rot={70} />
          <Leaf x={140} y={120} s={60} rot={200} />
          <Rose x={300} y={110} r={72} rot={8} />
          <Rose x={180} y={175} r={52} rot={-20} tone={1} />
          <Rose x={360} y={245} r={42} rot={40} />
          <Bud x={95} y={150} s={1.6} rot={-70} />
          <Bud x={250} y={300} s={1.4} rot={200} />
          <Bud x={400} y={330} s={1.1} rot={170} />
        </>
      }
      inkLayer={
        <>
          {stem("M110 155C140 150 160 165 180 175", 1)}
          {stem("M252 288C262 250 280 200 300 170", 1)}
          {stem("M398 318C385 300 372 280 362 262", 0.9)}
          {stem("M60 90C120 70 200 40 300 30", 0.7)}
          <path d="M40 300C120 300 200 330 300 360" style={ink(C.line, 0.8)} />
        </>
      }
    />
  );
}

/** Two small rose clusters. */
export function RoseCluster({
  variant = 1,
  className,
}: {
  variant?: 1 | 2;
  className?: string;
}) {
  return variant === 1 ? (
    <Painted
      viewBox="0 0 160 120"
      className={className}
      wash={
        <>
          <Leaf x={70} y={70} s={44} rot={170} />
          <Leaf x={92} y={72} s={42} rot={20} />
          <Rose x={62} y={58} r={28} />
          <Rose x={104} y={66} r={20} rot={30} tone={1} />
          <Bud x={140} y={50} s={0.9} rot={60} />
        </>
      }
      inkLayer={stem("M118 62C126 56 132 54 136 52", 0.8)}
    />
  ) : (
    <Painted
      viewBox="0 0 160 120"
      className={className}
      wash={
        <>
          <Leaf x={80} y={80} s={48} rot={200} />
          <Leaf x={80} y={80} s={40} rot={-30} />
          <Rose x={80} y={56} r={30} rot={-12} tone={1} />
          <Bud x={36} y={90} s={0.9} rot={-110} />
          <Bud x={126} y={92} s={0.8} rot={110} />
        </>
      }
    />
  );
}

/** Single rose leaf (ink + wash). */
export function RoseLeaf({ className }: { className?: string }) {
  return (
    <Painted
      viewBox="0 -30 100 60"
      className={className}
      wash={<Leaf x={4} y={0} s={92} />}
    />
  );
}

/** Fern sprig in fine ink line. */
export function FernSprig({ className }: { className?: string }) {
  const pts = [20, 34, 48, 62, 76, 90];
  return (
    <svg
      viewBox="0 0 40 110"
      className={cn("block", className)}
      aria-hidden
      focusable="false"
    >
      <path d="M20 108C20 80 21 40 20 4" style={ink(C.green, 1)} />
      {pts.map((y, i) => {
        const len = 14 - i * 1.6;
        return (
          <g key={y}>
            <path
              d={`M20 ${y}c-${len / 2}-2-${len}-6-${len}-10`}
              style={ink(C.green, 0.8)}
            />
            <path
              d={`M20 ${y}c${len / 2}-2 ${len}-6 ${len}-10`}
              style={ink(C.green, 0.8)}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Climbing-rose branch (diagonal). */
export function ClimbingBranch({ className }: { className?: string }) {
  return (
    <Painted
      viewBox="0 0 120 300"
      className={className}
      wash={
        <>
          <Leaf x={60} y={240} s={30} rot={200} />
          <Leaf x={64} y={180} s={28} rot={-20} />
          <Leaf x={58} y={110} s={26} rot={210} />
          <Rose x={70} y={200} r={20} rot={10} />
          <Rose x={52} y={130} r={14} tone={1} />
          <Bud x={66} y={50} s={1} rot={10} />
        </>
      }
      inkLayer={stem("M40 300C80 250 30 200 66 150C90 110 40 90 66 56", 1)}
    />
  );
}

/** Four distinct corner arrangements (drawn for the top-left; rotate/flip with CSS). */
export function Corner({
  kind = 1,
  className,
  style,
  flat,
}: {
  kind?: 1 | 2 | 3 | 4;
  className?: string;
  style?: CSSProperties;
  flat?: boolean;
}) {
  const arts: Record<number, ReactNode> = {
    1: (
      <>
        <Leaf x={20} y={30} s={50} rot={10} />
        <Leaf x={30} y={20} s={46} rot={75} />
        <Rose x={28} y={28} r={22} />
        <Bud x={78} y={22} s={0.8} rot={95} />
      </>
    ),
    2: (
      <>
        <Leaf x={10} y={10} s={60} rot={30} />
        <Leaf x={10} y={10} s={52} rot={58} />
        <Rose x={34} y={20} r={16} tone={1} />
        <Rose x={18} y={44} r={12} rot={40} />
      </>
    ),
    3: (
      <>
        <Leaf x={8} y={8} s={70} rot={18} />
        <Leaf x={8} y={8} s={40} rot={70} />
        <Bud x={56} y={30} s={1} rot={110} />
        <Bud x={26} y={58} s={0.9} rot={160} />
      </>
    ),
    4: (
      <>
        <Leaf x={4} y={40} s={44} rot={-20} />
        <Leaf x={40} y={4} s={44} rot={110} />
        <Rose x={22} y={22} r={18} rot={-25} />
        <Bud x={64} y={10} s={0.7} rot={80} />
        <Bud x={10} y={64} s={0.7} rot={190} />
      </>
    ),
  };
  return (
    <Painted
      viewBox="0 0 100 100"
      className={className}
      style={style}
      flat={flat}
      wash={arts[kind]}
      inkLayer={
        kind === 3
          ? stem("M4 4C30 20 50 26 56 30M4 4C14 30 22 50 26 58", 0.8)
          : undefined
      }
    />
  );
}

/** Garden vine running horizontally. */
export function GardenVine({ className }: { className?: string }) {
  return (
    <Painted
      viewBox="0 0 400 60"
      className={className}
      wash={
        <>
          {[40, 120, 200, 280, 360].map((x, i) => (
            <Leaf key={x} x={x} y={30} s={20} rot={i % 2 ? 30 : -30} />
          ))}
          <Rose x={200} y={30} r={14} />
          <Bud x={90} y={34} s={0.6} rot={-30} />
          <Bud x={310} y={34} s={0.6} rot={30} />
        </>
      }
      inkLayer={
        <path
          d="M0 32C60 20 120 44 200 30S340 20 400 32"
          style={ink(C.green, 0.8)}
        />
      }
    />
  );
}

/** Three fine-line dividers. */
export function Divider({
  kind = 1,
  className,
}: {
  kind?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 24"
      className={cn("mx-auto block h-6 w-60 max-w-full", className)}
      aria-hidden
      focusable="false"
    >
      {kind === 1 && (
        <>
          <path d="M10 12h90M140 12h90" style={ink(C.line, 0.8)} />
          <Bud x={120} y={18} s={0.55} />
        </>
      )}
      {kind === 2 && (
        <>
          <path
            d="M20 12C60 4 90 20 120 12S180 4 220 12"
            style={ink(C.line, 0.8)}
          />
          <path
            d="M100 12c4-6 10-6 12-2M140 12c-4-6-10-6-12-2"
            style={ink(C.green, 0.7)}
          />
        </>
      )}
      {kind === 3 && (
        <>
          <path d="M10 12h220" style={ink(C.line, 0.6)} />
          <path d="M10 15h220" style={ink(C.line, 0.3)} />
          <circle cx="120" cy="13" r="2.4" style={f(C.rose, 0.8)} />
        </>
      )}
    </svg>
  );
}

/** Rosebud ornament (small, crisp; no filter so it stays sharp at icon size). */
export function Rosebud({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-12 -26 24 38"
      className={cn("block", className)}
      aria-hidden
      focusable="false"
    >
      <Bud x={0} y={0} s={1} />
    </svg>
  );
}

/** Painted garden gate with climbing roses (venue illustration). */
export function GardenGate({ className }: { className?: string }) {
  return (
    <Painted
      viewBox="0 0 300 340"
      className={className}
      wash={
        <>
          <Leaf x={40} y={120} s={36} rot={-60} />
          <Leaf x={260} y={110} s={36} rot={240} />
          <Leaf x={90} y={50} s={30} rot={-10} />
          <Leaf x={210} y={50} s={30} rot={190} />
          <Rose x={60} y={90} r={24} />
          <Rose x={150} y={34} r={20} tone={1} />
          <Rose x={244} y={84} r={22} rot={30} />
          <Rose x={36} y={200} r={16} tone={1} />
          <Bud x={270} y={190} s={1} rot={20} />
          <Bud x={110} y={40} s={0.8} rot={-60} />
        </>
      }
      inkLayer={
        <>
          <path
            d="M50 330V130C50 60 100 30 150 30S250 60 250 130V330"
            style={ink(C.line, 1.4)}
          />
          <path
            d="M62 330V134C62 72 104 44 150 44S238 72 238 134V330"
            style={ink(C.line, 0.7)}
          />
          {[86, 110, 134, 166, 190, 214].map((x) => (
            <path
              key={x}
              d={`M${x} 330V${150 - Math.abs(150 - x) * 0.25}`}
              style={ink(C.green, 0.8)}
            />
          ))}
          <path
            d="M150 330V100M62 220H238M62 300H238"
            style={ink(C.green, 0.8)}
          />
          <path d="M20 330H280" style={ink(C.line, 1)} />
        </>
      }
    />
  );
}
