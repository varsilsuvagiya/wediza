/** Compact, data-free miniature used on the marketing design catalogue. */
export function PalaceMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#2a1616] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/palace/palace-night.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#190a0a]/35 via-[#190a0a]/15 to-[#190a0a]/85" />
      <div className="absolute inset-x-0 bottom-[12%] flex flex-col items-center text-center">
        <p className="text-[0.4rem] tracking-[0.34em] uppercase opacity-90">We&apos;re getting married</p>
        <p className="font-display mt-1.5 text-[1.5rem] leading-[0.92] tracking-[0.08em] uppercase">Arjun</p>
        <p className="font-display text-[1.2rem] leading-none text-[#c9a36a] italic">&amp;</p>
        <p className="font-display text-[1.5rem] leading-[0.92] tracking-[0.08em] uppercase">Meera</p>
        <p className="mt-2 text-[0.45rem] font-bold tracking-[0.3em]">14 · DECEMBER · 2026</p>
        <p className="font-display mt-0.5 text-[0.6rem] italic opacity-90">Udaipur, Rajasthan</p>
      </div>
    </div>
  );
}
