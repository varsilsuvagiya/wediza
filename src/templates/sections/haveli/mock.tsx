/** Compact, data-free miniature used on the marketing design catalogue: the gramophone in the haveli courtyard. */
export function HaveliMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#1a0e08] text-[#f4ead5]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/haveli/courtyard.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a0e08]/45 via-[#1a0e08]/10 to-[#1a0e08]/80" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/haveli/gramophone.webp" alt="" loading="lazy" decoding="async" className="absolute bottom-[8%] left-1/2 w-[62%] -translate-x-1/2" />
      <div className="absolute inset-x-0 top-[9%] flex flex-col items-center text-center">
        <p className="text-[0.4rem] tracking-[0.3em] text-[#e8cf94] uppercase">The wedding of</p>
        <p className="font-display mt-1 text-[1.35rem] leading-[1.02] text-[#e8cf94]">Gauri</p>
        <p className="font-display text-[0.9rem] leading-none text-[#c9a45c] italic">&amp;</p>
        <p className="font-display text-[1.35rem] leading-[1.02] text-[#e8cf94]">Abhimanyu</p>
        <p className="mt-1.5 text-[0.42rem] font-bold tracking-[0.28em]">6 · MARCH · 2027</p>
      </div>
    </div>
  );
}
