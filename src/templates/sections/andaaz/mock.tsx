/** Compact, data-free miniature used on the marketing design catalogue. */
export function AndaazMock() {
  return (
    <div className="wza-root wza-mock absolute inset-0 overflow-hidden text-center">
      <div className="wza-mock-door absolute inset-0" aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template ornament */}
      <img
        src="/templates/andaaz/chandelier.png"
        alt=""
        className="absolute top-[5%] left-1/2 w-[44%] -translate-x-1/2 opacity-80"
      />
      <div className="wza-mock-card absolute inset-x-[12%] top-[22%] bottom-[12%] flex flex-col items-center justify-center px-3">
        <p className="wza-kicker text-[0.4rem]">TOGETHER WITH THEIR FAMILIES</p>
        <p className="font-display mt-6 text-[2rem] leading-none italic">
          Meera
        </p>
        <p className="wza-amp my-1 text-xs">&amp;</p>
        <p className="font-display text-[2rem] leading-none italic">Aarav</p>
        <p className="wza-mock-date mt-6 text-[0.38rem] tracking-[0.2em]">
          23 · 01 · 2027
        </p>
      </div>
    </div>
  );
}
