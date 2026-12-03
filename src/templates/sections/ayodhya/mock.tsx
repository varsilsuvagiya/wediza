/** Compact, data-free miniature used on the marketing design catalogue: the Ram Mandir at dusk with the names in the sky. */
export function AyodhyaMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#1b2458] text-[#ffe7b8]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/ayodhya/temple.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-bottom" />
      <div className="absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#10163c] via-[#1b2458]/80 to-transparent" />
      <div className="absolute inset-x-0 top-[9%] flex flex-col items-center text-center">
        <p className="font-display text-[0.55rem] text-[#ffc861]">॥ श्री राम ॥</p>
        <p className="text-[0.38rem] tracking-[0.3em] text-[#f2c46b] uppercase">The wedding of</p>
        <p className="font-display mt-1 text-[1.5rem] leading-[1.02] font-bold italic">Janvi</p>
        <p className="font-display text-[0.8rem] leading-none text-[#f2c46b] italic">weds</p>
        <p className="font-display text-[1.5rem] leading-[1.02] font-bold italic">Raghav</p>
        <p className="mt-1.5 text-[0.42rem] tracking-[0.26em] text-[#fff1dc]">7 · FEBRUARY · 2027</p>
      </div>
    </div>
  );
}
