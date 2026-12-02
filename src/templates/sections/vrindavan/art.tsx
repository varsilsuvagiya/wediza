import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { initial } from "./strings";

export const ART = "/templates/vrindavan";

/** A painted Pichwai card (text erased from the artwork); live text goes in slots placed by fractions of the card. */
export function Card({ src, children, className }: { src: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("wzv-card", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src={`${ART}/${src}`} width={720} height={1279} alt="" loading="lazy" decoding="async" className="wzv-card-img" />
      {children}
    </div>
  );
}

/** Text area on a card: [x0, y0, x1, y1] as fractions of the card. */
export function Slot({ box, align = "center", children, className }: { box: [number, number, number, number]; align?: "left" | "center"; children: ReactNode; className?: string }) {
  const [x0, y0, x1, y1] = box;
  const style = { left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${(x1 - x0) * 100}%`, height: `${(y1 - y0) * 100}%` } as CSSProperties;
  return (
    <div className={cn("wzv-slot", align === "left" ? "wzv-left" : "wzv-center", className)} style={style}>
      {children}
    </div>
  );
}

export function Monogram({ groom, bride, className }: { groom: string; bride: string; className?: string }) {
  return (
    <span className={cn("wzv-mono", className)} aria-hidden>
      <span className="wzv-mono-mark">
        <span>{initial(groom)}</span>
        <span>{initial(bride)}</span>
      </span>
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("wzv-divider", className)} aria-hidden>
      <span />
      <i>❀</i>
      <span />
    </div>
  );
}

const falling = ["🏵️", "🌿"];
/** Marigolds and leaves drifting down the page (seeded, CSS only, hidden for reduced motion). */
export function Marigolds({ count = 14 }: { count?: number }) {
  const r = (i: number, s: number) => {
    const x = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <div className="wzv-fall pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{ left: `${Math.round(r(i, 1) * 100)}%`, fontSize: `${Math.round(14 + r(i, 2) * 12)}px`, animationDuration: `${(12 + r(i, 3) * 14).toFixed(1)}s`, animationDelay: `${(r(i, 4) * 10).toFixed(1)}s` }}
        >
          {falling[i % falling.length]}
        </span>
      ))}
    </div>
  );
}
