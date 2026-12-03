import { VELVET_ART } from "./art";

/** Gold leaf flakes drifting down a dark section. Positions come from the index, exactly as in the original, so server and browser agree. */
export function Flakes({ n }: { n: number }) {
  return (
    <div className="vb-flakes" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const style = {
          "--x": `${(i * 41 + 7) % 96}%`,
          "--t": `${13 + (i % 5) * 3}s`,
          "--d": `${(-((i * 2.9) % 15)).toFixed(1)}s`,
          "--s": 0.5 + (i % 3) * 0.25,
          "--sx": `${(i % 2 ? 1 : -1) * (16 + (i % 4) * 12)}px`,
          "--r": `${(i % 2 ? 1 : -1) * (120 + ((i * 37) % 220))}deg`,
        } as React.CSSProperties;
        return (
          <i style={style} key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${VELVET_ART}/flake-${1 + (i % 12)}.webp`} alt="" />
          </i>
        );
      })}
    </div>
  );
}
