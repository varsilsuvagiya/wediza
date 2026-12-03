import { cn } from "@/lib/utils";
import { initial } from "./strings";

export const ART = "/templates/kesar";

export function Divider({ className, small }: { className?: string; small?: boolean }) {
  return (
    <div className={cn("wzks-divider", small && "wzks-divider-sm", className)} aria-hidden>
      <span />
      <i>❀</i>
      <span />
    </div>
  );
}

/** Faint flowers and leaves pinned to a section's corners. */
export function Corners() {
  return (
    <>
      <span className="wzks-corner left-4 top-6 text-4xl" aria-hidden>🌿</span>
      <span className="wzks-corner right-6 top-12 text-3xl" aria-hidden>🌸</span>
      <span className="wzks-corner bottom-10 left-10 text-3xl" aria-hidden>🌼</span>
      <span className="wzks-corner bottom-6 right-4 text-4xl" aria-hidden>🌿</span>
    </>
  );
}

const petals = ["🌸", "🌸", "🌿", "🌸", "🌼", "🌿"];
/** Blossoms and leaves drifting down the page (seeded, CSS only, hidden for reduced motion). */
export function Petals({ count = 18 }: { count?: number }) {
  const r = (i: number, s: number) => {
    const x = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <div className="wzks-fall pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{ left: `${(r(i, 1) * 100).toFixed(1)}%`, fontSize: `${Math.round(15 + r(i, 2) * 18)}px`, animationDuration: `${(14 + r(i, 3) * 14).toFixed(1)}s`, animationDelay: `${(r(i, 4) * 11).toFixed(1)}s` }}
        >
          {petals[i % petals.length]}
        </span>
      ))}
    </div>
  );
}

/** Initials pressed into the wax seal (the artwork's own letters were erased). */
export function Monogram({ groom, bride, className }: { groom: string; bride: string; className?: string }) {
  return (
    <span className={cn("wzks-mono", className)} aria-hidden>
      <span className="wzks-mono-mark">
        <span>{initial(groom)}</span>
        <span>{initial(bride)}</span>
      </span>
    </span>
  );
}
