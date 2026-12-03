/** Compact, data-free miniature used on the marketing design catalogue: a newspaper front page. */
export function TimesMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#cfc6b0] p-[7%] text-[#1b1a17]">
      <div className="relative size-full bg-[#f2ebda] px-[7%] pt-[6%] shadow-[0_0_14px_rgba(0,0,0,0.25)]">
        <div className="flex justify-between text-[0.28rem] tracking-[0.12em] uppercase">
          <span>Vol. I · No. 1</span>
          <span>Lucknow Edition</span>
        </div>
        <div className="mt-1 border-y border-[#1b1a17] py-1 text-center font-serif text-[1.35rem] leading-none italic">The Shaadi Times</div>
        <div className="mt-1 bg-[#1b1a17] py-[2px] text-center text-[0.28rem] font-bold tracking-[0.1em] text-[#f2ebda]">✦ BREAKING: ROHAN &amp; ISHITA TO WED ✦</div>
        <p className="font-display mt-2 text-center text-[1.2rem] leading-[0.92] font-black uppercase">
          It&apos;s official:
          <br />
          Rohan &amp; Ishita
          <br />
          to tie the knot
        </p>
        <div className="mt-2 border-y border-[#1b1a17] py-[2px] text-center text-[0.26rem] tracking-[0.1em] uppercase">By our Special Correspondent</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img src="/templates/times/palace-garden.webp" alt="" loading="lazy" decoding="async" className="mt-2 h-[34%] w-full border border-[#1b1a17] object-cover grayscale contrast-125" />
        <div className="mt-2 grid grid-cols-2 gap-1">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} className="block h-[3px] bg-[#1b1a17]/20" />
          ))}
        </div>
      </div>
    </div>
  );
}
