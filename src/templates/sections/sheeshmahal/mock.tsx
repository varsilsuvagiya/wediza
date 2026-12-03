/** Compact, data-free miniature used on the marketing design catalogue: the lit mirror hall with the names in a mosaic arch. */
export function SheeshmahalMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b1026] text-[#f4e9d2]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/sheeshmahal/hall-lit.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1026]/35 via-transparent to-[#0b1026]/70" />
      <div className="absolute top-1/2 left-1/2 w-[78%] -translate-x-1/2 -translate-y-1/2" style={{ aspectRatio: "900 / 1177" }}>
        <div className="absolute inset-x-[16%] top-[15%] bottom-[3%] rounded-t-[50%/22%] bg-[radial-gradient(ellipse_at_50%_40%,rgba(20,28,64,0.88),rgba(8,10,28,0.95))]" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img src="/templates/sheeshmahal/names-frame.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        <div className="absolute inset-x-[19%] top-[27%] bottom-[8%] flex flex-col items-center justify-center text-center">
          <p className="font-display text-[0.42rem] tracking-[0.3em] text-[#d4a84b] uppercase">The wedding of</p>
          <p className="font-display mt-1 text-[1.25rem] leading-[0.95] text-[#fbe7b8] italic">Meher</p>
          <p className="font-display text-[0.6rem] leading-none text-[#d4a84b] italic">and</p>
          <p className="font-display text-[1.25rem] leading-[0.95] text-[#fbe7b8] italic">Rudra</p>
          <p className="mt-1.5 text-[0.34rem] tracking-[0.24em] uppercase">20 · February · 2027</p>
        </div>
      </div>
    </div>
  );
}
