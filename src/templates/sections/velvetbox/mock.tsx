/** Compact, data-free miniature used on the marketing design catalogue: the open box on a walnut table under the names in gold. */
export function VelvetboxMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#2a1a10] text-[#f7eedc]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/velvetbox/table.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c0804]/20 via-transparent to-[#0c0804]/60" />
      <div className="absolute inset-x-0 top-[9%] flex flex-col items-center text-center">
        <p className="font-display text-[0.5rem] text-[#e8cf94] italic">The wedding of</p>
        <p className="font-display mt-1 text-[1.05rem] leading-[1.05] tracking-[0.08em] text-[#e8cf94] uppercase">Myra</p>
        <p className="font-display text-[0.7rem] leading-none text-[#c9a45c] italic">&amp;</p>
        <p className="font-display text-[1.05rem] leading-[1.05] tracking-[0.08em] text-[#e8cf94] uppercase">Advait</p>
        <p className="mt-1.5 text-[0.4rem] tracking-[0.3em] uppercase">23 · January · 2027</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/velvetbox/box-inside.webp" alt="" loading="lazy" decoding="async" className="absolute bottom-[9%] left-1/2 w-[58%] -translate-x-1/2" />
    </div>
  );
}
