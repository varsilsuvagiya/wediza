import { GLASS } from "./art";

/** Marketing miniature of Garden Romance: the glasshouse facade with names on an ivory glass panel. Fixed colours; illustrative names. */
export function GlasshouseMock() {
  return (
    <div
      className="absolute inset-0 overflow-hidden text-[#244B3A]"
      style={{ background: "linear-gradient(160deg, #E9E1D2, #A8B9A1)" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
      <img
        src={GLASS.exterior.m}
        width={900}
        height={1400}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover object-[65%_40%]"
      />
      <div className="absolute inset-x-[7%] bottom-[8%] rounded-xl bg-[#F8F5EC]/85 px-3 py-3 backdrop-blur-sm">
        <p className="text-[0.4rem] font-semibold tracking-[0.2em] text-[#4F5E52] uppercase">
          The Secret Glasshouse
        </p>
        <p className="font-display mt-1 text-[1.6rem] leading-[0.95]">Aarav</p>
        <p className="font-display text-[0.8rem] text-[#788B64] italic">
          &amp;
        </p>
        <p className="font-display text-[1.6rem] leading-[0.95] italic">
          Meera
        </p>
        <p className="font-display mt-1.5 text-[0.65rem]">23 · 01 · 2027</p>
      </div>
    </div>
  );
}
