import { OliveBranch, SILK } from "./art";

/** Marketing miniature of Sage & Silk: silk, a sage ribbon and the paper card. Fixed colours; illustrative names. */
export function SageMock() {
  return (
    <div className="wzs-root absolute inset-0 overflow-hidden bg-[#faf8f1] text-[#3e433d]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
      <img src={SILK.ivory.m} width={900} height={1400} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="wzs-ribbon absolute inset-x-0 top-[16%] h-2" aria-hidden />
      <div className="wzs-paper absolute inset-x-[12%] top-[24%] bottom-[14%] grid place-items-center shadow-[0_6px_14px_-6px_rgb(62_67_61/0.35)]">
        <div className="absolute inset-1 shadow-[inset_0_0_0_0.5px_rgb(198_174_130/0.7)]" aria-hidden />
        <OliveBranch className="absolute -top-1 -right-1 w-10" draw={false} />
        <div className="text-center">
          <p className="font-display text-[0.55rem] tracking-[0.1em] text-[#b39a6c]">M &amp; A</p>
          <p className="font-display mt-2 text-[1rem] leading-none font-light">Meera</p>
          <p className="font-display text-[0.55rem] text-[#b39a6c] italic">&amp;</p>
          <p className="font-display text-[1rem] leading-none font-light">Aarav</p>
          <p className="mt-2 text-[0.3rem] tracking-[0.25em] text-[#5c625a] uppercase">14 · 02 · 2027</p>
        </div>
      </div>
    </div>
  );
}
