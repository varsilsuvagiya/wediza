import { JANNAT_ART } from "./art";

/**
 * Rose petals drifting down a section, or (`burst`) one quick fall of them over the opening. The positions are worked out from the
 * index, exactly as the original did, so the server and the browser draw the same petals.
 */
export function Petals({ n, burst = false, className = "jb-petals" }: { n: number; burst?: boolean; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const p = 1 + ((i * 3 + (burst ? 1 : 0)) % 8);
        const style = {
          "--x": `${(i * 37 + 11) % 96}%`,
          "--t": `${burst ? 3 + (i % 4) * 0.6 : 11 + (i % 5) * 2.6}s`,
          "--d": `${burst ? (i % 6) * 0.12 : -((i * 2.3) % 13)}s`,
          "--s": 0.6 + (i % 3) * 0.22,
          "--sx": `${(i % 2 ? 1 : -1) * (20 + (i % 4) * 14)}px`,
          "--r": `${(i % 2 ? 1 : -1) * (160 + ((i * 23) % 200))}deg`,
        } as React.CSSProperties;
        return (
          <i style={style} key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${JANNAT_ART}/petal-${p}.webp`} alt="" />
          </i>
        );
      })}
    </div>
  );
}

/** Bulbuls crossing the sky. `k` is the position of the group on the page (it varies height, speed and direction). */
export function Birds({ k, n }: { k: number; n: number }) {
  return (
    <div className="jb-birds" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const r = (k + i) % 2;
        const style = { "--y": `${10 + ((k * 31 + i * 23) % 40)}%`, "--t": `${18 + ((k + i) % 3) * 5}s`, "--d": `${-((k * 7 + i * 9) % 17)}s` } as React.CSSProperties;
        return (
          <i className={r ? "rtl" : undefined} style={style} key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${JANNAT_ART}/bulbul-${r ? 3 : 1}.webp`} alt="" />
          </i>
        );
      })}
    </div>
  );
}
