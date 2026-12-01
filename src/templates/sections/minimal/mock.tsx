/** Marketing miniature of The Minimal Edit: a magazine cover with oversized serif names. Fixed colours; illustrative names. */
export function MinimalMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-white px-3 pt-3 text-[#171717]">
      <div className="flex justify-between border-b border-[#d6d3ca] pb-1.5 text-[0.36rem] tracking-[0.22em] text-[#454545] uppercase">
        <span>The Wedding Edition</span>
        <span>Vol. 01</span>
      </div>
      <div className="absolute top-[24%] right-3 bottom-[22%] w-[38%] bg-[#EAE8E1]" aria-hidden>
        <span className="font-display absolute inset-0 grid place-items-center text-[2.2rem] text-[#2e2e2e] italic">M</span>
      </div>
      <p className="font-display relative mt-[22%] text-[2.1rem] leading-[0.9] font-light tracking-[-0.03em]">Meera</p>
      <p className="relative my-1 flex items-center gap-1.5">
        <span className="h-px w-5 bg-[#171717]" />
        <span className="font-display text-[0.7rem] text-[#9c7f50] italic">&amp;</span>
      </p>
      <p className="font-display relative pl-[14%] text-[2.1rem] leading-[0.9] font-light tracking-[-0.03em]">Aarav</p>
      <div className="absolute inset-x-3 bottom-3 flex justify-between border-t border-[#d6d3ca] pt-1.5 text-[0.36rem] tracking-[0.22em] text-[#454545] uppercase">
        <span>23.01.2027</span>
        <span>Udaipur</span>
      </div>
    </div>
  );
}
