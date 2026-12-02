/** Compact, data-free miniature used on the marketing design catalogue. */
export function BellissimoMock() {
  return (
    <div className="wzb-mock absolute inset-0 overflow-hidden text-center">
      <div className="wzb-mock-floral absolute inset-0" aria-hidden />
      <div className="absolute inset-x-0 top-[17%] px-3">
        <p className="wzb-mock-gold text-[0.34rem] tracking-[0.28em] uppercase">
          The Wedding Invitation Of
        </p>
        <p className="font-display mt-3 text-[2.1rem] leading-none italic">
          Aarav
        </p>
        <p className="wzb-mock-gold font-display my-1 text-sm" aria-hidden>
          ♡
        </p>
        <p className="font-display text-[2.1rem] leading-none italic">Meera</p>
        <div className="wzb-mock-rule mx-auto mt-4 w-1/2" aria-hidden />
        <p className="wzb-mock-gold font-display mt-3 text-[0.62rem] tracking-[0.12em]">
          23 January 2027
        </p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img
        src="/templates/bellissimo/bouquet.webp"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute bottom-[8%] left-1/2 w-[30%] -translate-x-1/2 opacity-90"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img
        src="/templates/bellissimo/wax-seal.webp"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute bottom-[3%] left-1/2 w-[24%] -translate-x-1/2"
      />
    </div>
  );
}
