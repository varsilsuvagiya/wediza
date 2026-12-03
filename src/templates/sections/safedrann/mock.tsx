/** Compact, data-free miniature used on the marketing design catalogue: the moonlit Rann under a toran with the names in white. */
export function SafedrannMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#121b3a] text-[#fff8ec]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/safedrann/rann-moon.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#080c20]/55 via-[#080c20]/25 to-[#080c20]/45" />
      <div className="absolute inset-x-0 top-0 h-[9%] bg-[url('/templates/safedrann/toran.webp')] bg-[length:auto_100%] bg-repeat-x" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/safedrann/moon.webp" alt="" loading="lazy" decoding="async" className="absolute top-[14%] right-[16%] w-[17%]" />
      <div className="absolute inset-x-0 top-[34%] flex flex-col items-center text-center">
        <p className="font-display text-[0.55rem] tracking-[0.1em] text-[#f1d592] italic">Shubh Lagna</p>
        <p className="font-display mt-0.5 text-[1.05rem] leading-[1.05] tracking-[0.1em] uppercase">Krupa</p>
        <p className="font-display text-[0.7rem] leading-none text-[#f1d592] italic">&amp;</p>
        <p className="font-display text-[1.05rem] leading-[1.05] tracking-[0.1em] uppercase">Devang</p>
        <p className="mt-1.5 text-[0.36rem] tracking-[0.3em] uppercase">22 · January · 2027</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/safedrann/camel-kneel.webp" alt="" loading="lazy" decoding="async" className="absolute bottom-[4%] left-[10%] w-[44%]" />
    </div>
  );
}
