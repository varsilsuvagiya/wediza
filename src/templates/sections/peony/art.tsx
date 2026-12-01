import type { CSSProperties } from "react";

/** Blush Bloom artwork: the rendered peony stills plus small SVG petals and leaves. */

export const PEONY = {
  bloom: { src: "/templates/peony/peony-bloom.webp", w: 1518, h: 916 },
  top: { src: "/templates/peony/peony-top.webp", w: 1518, h: 1353 },
  half: { src: "/templates/peony/peony-half.webp", w: 1134, h: 696 },
  bud: { src: "/templates/peony/peony-bud.webp", w: 461, h: 324 },
} as const;

/** Decorative rendered peony (transparent WebP). Always aria-hidden. */
export function Peony({
  kind,
  className,
  style,
  eager,
}: {
  kind: keyof typeof PEONY;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  const a = PEONY[kind];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static transparent artwork, pre-sized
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
  );
}

/** A single soft petal. */
export function Petal({
  className,
  style,
  fill = "#E8AFBD",
}: {
  className?: string;
  style?: CSSProperties;
  fill?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 28"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      <path
        d="M10 1C15 6 19 13 17 20c-1.5 5-5 7-7 7s-5.5-2-7-7C1 13 5 6 10 1Z"
        fill={fill}
      />
      <path
        d="M10 4c-1 7-1 15 0 22"
        stroke="#fff"
        strokeOpacity=".45"
        strokeWidth=".8"
        fill="none"
      />
    </svg>
  );
}

/** A pair of sage leaves on a short stem. */
export function Leaves({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 60"
      className={className}
      aria-hidden
      focusable="false"
    >
      <path
        d="M4 56C24 46 40 34 76 6"
        stroke="#9BAA91"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M30 40C26 26 34 14 46 10 46 24 40 34 30 40Z"
        fill="#9BAA91"
        fillOpacity=".75"
      />
      <path
        d="M44 30C52 20 64 18 72 22 64 32 54 34 44 30Z"
        fill="#B7C3AE"
        fillOpacity=".8"
      />
      <path
        d="M16 50C10 40 14 30 22 26 24 36 22 44 16 50Z"
        fill="#B7C3AE"
        fillOpacity=".7"
      />
    </svg>
  );
}

/** Small round bud marker for the story stem. */
export function BudMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      focusable="false"
    >
      <circle cx="12" cy="12" r="11" fill="#FFF8EF" stroke="#9BAA91" />
      <path d="M12 5c4 3 5 8 0 13-5-5-4-10 0-13Z" fill="#D994A5" />
      <path
        d="M12 18c-2-1-5-1-6 1M12 18c2-1 5-1 6 1"
        stroke="#9BAA91"
        fill="none"
      />
    </svg>
  );
}

/** Thin champagne rule with a centred petal. */
export function Rule({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`} aria-hidden>
      <span className="h-px w-14 bg-[var(--w-line)]" />
      <Petal className="h-3.5 w-2.5" fill="#D994A5" />
      <span className="h-px w-14 bg-[var(--w-line)]" />
    </div>
  );
}
