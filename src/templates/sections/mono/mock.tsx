import { ART } from "./art";

/** Marketing miniature of Monochrome Love: the silhouette in the doorway with film-title names. Fixed colours; illustrative names. */
export function MonoMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#080808] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
      <img
        src={ART("doorway").m}
        width={900}
        height={1400}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgb(8 8 8 / 0.5), transparent 30%, rgb(8 8 8 / 0.2) 50%, rgb(8 8 8 / 0.9) 82%)",
        }}
      />
      <p className="absolute inset-x-2 top-2 font-mono text-[0.32rem] tracking-[0.2em] text-white/80 uppercase">
        Reel 01 · Wediza Film
      </p>
      <div className="absolute inset-x-0 bottom-[10%] text-center">
        <p className="font-mono text-[0.34rem] tracking-[0.25em] text-white/80 uppercase">
          A Story of Two
        </p>
        <p className="font-display mt-1 text-[1.15rem] leading-none tracking-[0.06em] uppercase">
          Meera
        </p>
        <p className="font-display text-[0.6rem]">&amp;</p>
        <p className="font-display text-[1.15rem] leading-none tracking-[0.06em] uppercase">
          Aarav
        </p>
      </div>
    </div>
  );
}
