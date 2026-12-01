import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Rendered architecture (scripts/render/render-terra.mjs). Portrait screens get the portrait crop. */
export type ArtKind =
  "arch" | "golden" | "arcade" | "detail" | "layer-sky" | "layer-wall";
const PORTRAIT: Record<ArtKind, boolean> = {
  arch: true,
  golden: true,
  arcade: true,
  detail: false,
  "layer-sky": true,
  "layer-wall": true,
};
export const ART = (k: ArtKind) => ({
  d: `/templates/terra/${k}.webp`,
  m: `/templates/terra/${k}-m.webp`,
});

export function Art({
  kind,
  eager,
  className,
  style,
}: {
  kind: ArtKind;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const a = ART(kind);
  return (
    <picture>
      {PORTRAIT[kind] && (
        <source media="(max-aspect-ratio: 1/1)" srcSet={a.m} />
      )}
      <img
        src={a.d}
        alt=""
        width={1920}
        height={1200}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cn("size-full object-cover", className)}
        style={style}
      />
    </picture>
  );
}

/** Small arch outline holding a numeral (chapters, countdown). */
export function ArchMark({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "wzt-archmark relative inline-grid place-items-center",
        className,
      )}
    >
      <svg
        viewBox="0 0 60 80"
        className="absolute inset-0 size-full"
        aria-hidden
        focusable="false"
        preserveAspectRatio="none"
      >
        <path
          d="M4 79V30a26 26 0 0 1 52 0v49"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="relative pt-[18%]">{children}</span>
    </span>
  );
}

/** One olive sprig: the template's only botanical accent. */
export function Olive({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 40"
      className={cn("text-[var(--w-accent2)]", className)}
      aria-hidden
      focusable="false"
    >
      <path
        d="M4 30C24 26 46 18 76 6"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
      {[
        [18, 27, -30],
        [28, 23, 25],
        [38, 20, -35],
        [48, 16, 20],
        [58, 12, -30],
        [67, 9, 18],
      ].map(([x, y, r], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y + (i % 2 ? 4 : -4)}
          rx="6.5"
          ry="2.2"
          fill="currentColor"
          opacity={0.85}
          transform={`rotate(${r} ${x} ${y + (i % 2 ? 4 : -4)})`}
        />
      ))}
    </svg>
  );
}

/** Photo or artwork inside an arch-topped frame. */
export function ArchPhoto({
  src,
  alt = "",
  fallback,
  className,
  eager,
  pos,
}: {
  src?: string | null;
  alt?: string;
  fallback: ArtKind;
  className?: string;
  eager?: boolean;
  pos?: string;
}) {
  return (
    <div
      className={cn(
        "wzt-reveal relative overflow-hidden rounded-t-[999px] bg-[#D9C2A0]",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <Art
          kind={fallback}
          eager={eager}
          style={pos ? { objectPosition: pos } : undefined}
        />
      )}
    </div>
  );
}
