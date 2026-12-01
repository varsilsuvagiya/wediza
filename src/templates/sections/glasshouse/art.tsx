import type { CSSProperties } from "react";

/** Garden Romance artwork: rendered glasshouse photographs plus original SVG foliage and line drawings. */

export const GLASS = {
  exterior: {
    src: "/templates/glasshouse/exterior.webp",
    m: "/templates/glasshouse/exterior-m.webp",
    w: 1920,
    h: 1200,
  },
  interior: {
    src: "/templates/glasshouse/interior.webp",
    m: "/templates/glasshouse/interior-m.webp",
    w: 1920,
    h: 1200,
  },
  golden: {
    src: "/templates/glasshouse/golden.webp",
    m: "/templates/glasshouse/golden-m.webp",
    w: 1920,
    h: 1200,
  },
  ceiling: {
    src: "/templates/glasshouse/ceiling.webp",
    m: null,
    w: 1920,
    h: 1080,
  },
  arch: { src: "/templates/glasshouse/arch.webp", m: null, w: 1200, h: 1500 },
} as const;

/** Decorative photograph (aria-hidden) with a portrait variant for small screens. */
export function Photo({
  kind,
  className,
  style,
  eager,
}: {
  kind: keyof typeof GLASS;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  const a = GLASS[kind];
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
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
}

type Art = { className?: string; style?: CSSProperties };

/** Monstera leaf with fenestrations (cut slits and holes). */
export function Monstera({
  className,
  style,
  fill = "#244B3A",
}: Art & { fill?: string }) {
  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        fillRule="evenodd"
        fill={fill}
        d="M100 214C60 200 14 160 8 104 4 58 40 14 96 8c58-4 98 38 96 92-2 56-44 100-92 114Z
           M100 210 L100 30
           M98 120 L20 92 24 100 98 128Z
           M98 80 L34 50 32 58 98 88Z
           M102 120 L182 96 178 104 102 128Z
           M102 82 L166 52 168 60 102 90Z
           M98 160 L36 150 42 158 98 168Z
           M102 162 L164 152 158 160 102 170Z
           M60 112a7 9 0 1 0 0.1 0Z M140 112a7 9 0 1 0 0.1 0Z M70 70a5 7 0 1 0 0.1 0Z M132 72a5 7 0 1 0 0.1 0Z"
      />
      <path
        d="M100 214V24"
        stroke="#F8F5EC"
        strokeOpacity=".25"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}

/** Fern frond: a curved rachis with tapering pinnae. */
export function Fern({
  className,
  style,
  fill = "#788B64",
}: Art & { fill?: string }) {
  const pinnae = Array.from({ length: 14 }, (_, i) => {
    const t = i / 14;
    const y = 200 - t * 180;
    const x = 40 + Math.sin(t * 1.6) * 40;
    const len = 46 * (1 - t * 0.75);
    return (
      <g key={i}>
        <path
          d={`M${x} ${y}q${len * 0.6} -10 ${len} -${len * 0.5}q-${len * 0.5} 14 -${len} ${len * 0.5}Z`}
        />
        <path
          d={`M${x} ${y}q-${len * 0.6} -10 -${len} -${len * 0.5}q${len * 0.5} 14 ${len} ${len * 0.5}Z`}
        />
      </g>
    );
  });
  return (
    <svg
      viewBox="-20 0 160 210"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M40 208C44 140 70 60 80 18"
        stroke={fill}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <g fill={fill}>{pinnae}</g>
    </svg>
  );
}

/** Olive branch: slim stem, narrow leaves and two olives. */
export function OliveBranch({ className, style }: Art) {
  const leaves = [
    [30, 50, -40],
    [52, 40, 30],
    [74, 34, -35],
    [96, 26, 28],
    [118, 20, -30],
    [140, 14, 25],
    [162, 10, -20],
  ] as const;
  return (
    <svg
      viewBox="0 0 200 70"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M4 62C60 44 120 24 196 6"
        stroke="#788B64"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      {leaves.map(([x, y, r], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="14"
          ry="3.6"
          fill={i % 2 ? "#A8B9A1" : "#788B64"}
          transform={`rotate(${r} ${x} ${y})`}
        />
      ))}
      <circle cx="64" cy="46" r="4" fill="#244B3A" fillOpacity=".7" />
      <circle cx="128" cy="28" r="3.5" fill="#244B3A" fillOpacity=".6" />
    </svg>
  );
}

/** Broad tropical (banana-like) leaf with fine veins. */
export function BroadLeaf({
  className,
  style,
  fill = "#173A2D",
}: Art & { fill?: string }) {
  return (
    <svg
      viewBox="0 0 120 240"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M60 236C20 190 8 110 30 50 40 24 52 10 60 4c8 6 20 20 30 46 22 60 10 140-30 186Z"
        fill={fill}
      />
      <path
        d="M60 236V10"
        stroke="#F8F5EC"
        strokeOpacity=".2"
        strokeWidth="1.5"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          d={`M60 ${40 + i * 18}l-${26 - i}-12M60 ${40 + i * 18}l${26 - i}-12`}
          stroke="#F8F5EC"
          strokeOpacity=".14"
        />
      ))}
    </svg>
  );
}

/** Fine botanical line drawing of the glasshouse arch with open doors. Uses currentColor. */
export function ArchLine({ className, style }: Art) {
  return (
    <svg
      viewBox="0 0 160 140"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M20 136V70a60 60 0 0 1 120 0v66" />
      <path d="M30 136V72a50 50 0 0 1 100 0v64" strokeOpacity=".6" />
      <path d="M80 22v114M30 96h100M36 60h88" strokeOpacity=".5" />
      <path d="M80 22l-36 30M80 22l36 30" strokeOpacity=".4" />
      <path d="M58 136V92h22M102 136V92H80" />
      <path d="M58 92l-14 6v38M102 92l14 6v38" strokeOpacity=".8" />
      <path d="M8 136h144" />
      <path
        d="M14 136c-2-14 4-24 10-28M146 136c2-14-4-24-10-28M24 110c-6 0-10-4-10-8M136 110c6 0 10-4 10-8"
        strokeOpacity=".7"
      />
    </svg>
  );
}

/** Thin champagne rule with a centred leaf. */
export function LeafDivider({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`} aria-hidden>
      <span className="h-px w-14 bg-[var(--w-line)]" />
      <LeafMark className="h-3.5 w-3.5 text-[var(--w-accent2)]" />
      <span className="h-px w-14 bg-[var(--w-line)]" />
    </div>
  );
}

/** Small single leaf (currentColor). */
export function LeafMark({ className, style }: Art) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path d="M3 17C3 8 9 3 17 3c0 8-5 14-14 14Z" fill="currentColor" />
      <path
        d="M3 17L13 7"
        stroke="#F8F5EC"
        strokeOpacity=".6"
        strokeWidth=".8"
      />
    </svg>
  );
}

/** Blurred leaf silhouettes, like sunlight through foliage. Slow sway (off for reduced motion). */
export function LeafShadow({ className }: { className?: string }) {
  return (
    <div
      className={`wzg-shadow pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
      aria-hidden
    >
      <Monstera
        className="wzg-sway absolute -top-[10%] -left-[6%] w-[46%] max-w-[520px]"
        fill="#0E2219"
      />
      <BroadLeaf
        className="wzg-sway wzg-sway-2 absolute -top-[16%] right-[8%] w-[22%] max-w-[260px] rotate-[24deg]"
        fill="#0E2219"
      />
      <Fern
        className="wzg-sway wzg-sway-3 absolute top-[30%] -right-[4%] w-[26%] max-w-[300px] -rotate-[60deg]"
        fill="#0E2219"
      />
    </div>
  );
}
