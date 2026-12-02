import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { initial, seeded } from "./strings";

export const ART = "/templates/dakshin";

/** The couple's initials in gold script on an ivory disc (stands in for a printed monogram). */
export function Monogram({ groom, bride, className }: { groom: string; bride: string; className?: string }) {
  return (
    <span className={cn("wzd-mono", className)} aria-hidden>
      <span className="wzd-mono-mark">
        <span>{initial(groom)}</span>
        <span>{initial(bride)}</span>
      </span>
    </span>
  );
}

/** Thin gold rules with a flower in the middle. */
export function Flourish({ className }: { className?: string }) {
  return (
    <div className={cn("wzd-flourish", className)} aria-hidden>
      <span />
      <i>❀</i>
      <span />
    </div>
  );
}

function Bell({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden focusable="false">
      <rect x="11.25" y="1" width="1.5" height="4" rx="0.5" />
      <path d="M12 5C8.134 5 5 8.134 5 12v4h14v-4c0-3.866-3.134-7-7-7Z" />
      <path d="M4 16.5c0-.276.224-.5.5-.5h15c.276 0 .5.224.5.5V18H4v-1.5Z" />
      <circle cx="12" cy="20" r="2" />
    </svg>
  );
}

const bells = [
  { side: "left", rope: "h-16 sm:h-28", size: "size-10 sm:size-16", delay: 0.2 },
  { side: "left", rope: "h-10 sm:h-20", size: "size-8 sm:size-12", delay: 0.8 },
  { side: "right", rope: "h-12 sm:h-24", size: "size-9 sm:size-14", delay: 0.5 },
  { side: "right", rope: "h-20 sm:h-32", size: "size-10 sm:size-16", delay: 1.1 },
] as const;

/** Temple bells hanging from the top edge, swinging gently. */
export function Bells() {
  const group = (side: "left" | "right") => (
    <div className="flex items-start gap-4 sm:gap-8">
      {bells
        .filter((b) => b.side === side)
        .map((b, i) => (
          <div key={i} className="wzd-bell flex flex-col items-center" style={{ animationDelay: `${b.delay}s` }}>
            <div className={cn("w-0.5", b.rope)} style={{ background: "rgb(180 83 9 / 0.4)" }} />
            <Bell className={cn("wzd-bell-body", b.size)} />
          </div>
        ))}
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-between px-4 sm:px-12" aria-hidden>
      {group("left")}
      {group("right")}
    </div>
  );
}

/**
 * Daisies, rose petals and leaves drifting down the whole page, plus one butterfly. Fixed to the viewport;
 * positions are seeded so the server markup is stable. Hidden for reduced motion.
 */
export function Petals({ count = 18 }: { count?: number }) {
  const kinds = ["daisy", "rose", "🌸", "🍃"] as const;
  return (
    <div className="wzd-petals pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const kind = kinds[i % kinds.length];
        const size = Math.round(22 + seeded(i, 3) * 24);
        const style = {
          left: `${Math.round(seeded(i, 1) * 100)}%`,
          animationDuration: `${(12 + seeded(i, 2) * 14).toFixed(1)}s`,
          animationDelay: `${(seeded(i, 4) * 10).toFixed(1)}s`,
        } as CSSProperties;
        return (
          <div key={i} className="wzd-petal" style={style}>
            {kind === "daisy" || kind === "rose" ? (
              // eslint-disable-next-line @next/next/no-img-element -- static template artwork
              <img src={`${ART}/petal-${kind}.webp`} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: "contain" }} />
            ) : (
              <span style={{ fontSize: Math.round(size * 0.55), lineHeight: 1 }}>{kind}</span>
            )}
          </div>
        );
      })}
      <div className="wzd-butterfly">
        <span className="wzd-wings">
          <svg width="38" height="32" viewBox="0 0 64 52" focusable="false">
            <ellipse cx="32" cy="26" rx="1.6" ry="11" fill="#1f2937" />
            <circle cx="32" cy="14" r="2.2" fill="#1f2937" />
            <path d="M32 13C29 8 27 6 25 5M32 13c3-5 5-7 7-8" stroke="#1f2937" strokeWidth="1" fill="none" strokeLinecap="round" />
            <path d="M30 22C10 10 2 22 6 32s18 6 24-2Z" fill="#3b82f6" opacity="0.95" />
            <path d="M30 30c-12 8-20 14-16 18 6 2 14-6 16-12Z" fill="#60a5fa" opacity="0.95" />
            <path d="M34 22c20-12 28 0 24 10s-18 6-24-2Z" fill="#3b82f6" opacity="0.95" />
            <path d="M34 30c12 8 20 14 16 18-6 2-14-6-16-12Z" fill="#60a5fa" opacity="0.95" />
          </svg>
        </span>
      </div>
    </div>
  );
}
