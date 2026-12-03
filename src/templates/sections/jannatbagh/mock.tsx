/** Compact, data-free miniature used on the marketing design catalogue: the flowing garden with the names in the dawn sky. */
export function JannatbagMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#f1e7ea] text-[#0e4a38]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/jannatbagh/garden-flow.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-bottom" />
      <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-[#f1e7ea] via-[#f1e7ea]/70 to-transparent" />
      <div className="absolute inset-x-0 top-[8%] flex flex-col items-center text-center">
        <p className="font-display text-[0.5rem] text-[#9e1b32] italic">A garden of forever</p>
        <p className="text-[0.38rem] tracking-[0.3em] text-[#8a6a2e] uppercase">The wedding of</p>
        <p className="font-display mt-1 text-[1.5rem] italic leading-[1.02]">Inaaya</p>
        <p className="font-display text-[0.8rem] leading-none text-[#a8823e] italic">and</p>
        <p className="font-display text-[1.5rem] italic leading-[1.02]">Rehan</p>
        <p className="mt-1.5 text-[0.42rem] tracking-[0.26em]">20 · FEBRUARY · 2027</p>
      </div>
    </div>
  );
}
