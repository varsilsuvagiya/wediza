import { AYODHYA_ART } from "./art";

/**
 * Marigold, rose and lotus petals drifting down a section (or, `fast`, one quick fall of them over the opening). The positions are
 * worked out from the index, exactly as the original did, so the server and the browser draw the same petals.
 */
export function Petals({ n, fast = false, className = "rm-petals" }: { n: number; fast?: boolean; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const p = 1 + ((i * 3 + n) % 8);
        const style = {
          "--x": `${(i * 37 + n * 11) % 96}%`,
          "--t": `${(fast ? 5 : 11) + ((i * 7) % 6)}s`,
          "--d": `${(-((i * 2.3) % 11)).toFixed(1)}s`,
          "--s": (0.6 + ((i * 13) % 5) * 0.12).toFixed(2),
          "--dx": `${(i % 2 ? 1 : -1) * (20 + ((i * 7) % 40))}px`,
        } as React.CSSProperties;
        return (
          <i className="pt" style={style} key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${AYODHYA_ART}/petal-${p}.webp`} alt="" />
          </i>
        );
      })}
    </div>
  );
}
