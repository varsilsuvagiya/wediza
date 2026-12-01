import { Crescent, LAV } from "./art";

/** Marketing miniature of Lavender Dreams: the twilight field with champagne names in the sky. Fixed colours; illustrative names. */
export function LavenderMock() {
  return (
    <div
      className="absolute inset-0 overflow-hidden text-[#E3CC95]"
      style={{ background: "linear-gradient(180deg, #342544, #59617F)" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
      <img
        src={LAV.field.m}
        width={900}
        height={1400}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover object-[50%_60%]"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgb(36 24 50 / 0.8), rgb(52 37 68 / 0.3) 55%, transparent)",
        }}
      />
      <div className="absolute inset-x-0 top-[12%] px-3 text-center">
        <Crescent className="mx-auto size-4" />
        <p className="mt-1.5 text-[0.4rem] font-semibold tracking-[0.2em] text-[#F0E2BF] uppercase">
          The Midnight Lavender Estate
        </p>
        <p className="font-display mt-1.5 text-[1.6rem] leading-[0.95]">
          Aarav
        </p>
        <p className="font-display text-[0.8rem] italic">&amp;</p>
        <p className="font-display text-[1.6rem] leading-[0.95] italic">
          Meera
        </p>
        <p className="font-display mt-1.5 text-[0.65rem] text-[#FBF7F0]">
          23 · 01 · 2027
        </p>
      </div>
    </div>
  );
}
