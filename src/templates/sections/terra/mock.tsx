import { ART } from "./art";

/** Marketing miniature of Terra Modern: the sunlit sandstone arch with names on cream plaster. Fixed colours; illustrative names. */
export function TerraMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#F7F1E7] text-[#48352C]">
      <div className="absolute inset-x-[14%] top-[8%] aspect-[3/4] overflow-hidden rounded-t-full">
        {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
        <img
          src={ART("arch").m}
          width={900}
          height={1400}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </div>
      <div className="absolute inset-x-0 bottom-[9%] text-center">
        <p className="font-display inline-block bg-[#F7F1E7] px-1.5 text-[1.5rem] leading-none">
          Meera
        </p>
        <p className="font-display text-[0.75rem] text-[#B76549]">&amp;</p>
        <p className="font-display text-[1.5rem] leading-none">Aarav</p>
        <p className="mt-1.5 text-[0.4rem] font-semibold tracking-[0.22em] text-[#5E4739] uppercase">
          23 · 01 · 2027
        </p>
      </div>
    </div>
  );
}
