/** Compact, data-free miniature used on the marketing design catalogue. */
export function GarbaMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#ffe3c4] to-[#fff3e3] text-center">
      <div
        className="absolute inset-0 opacity-60"
        style={{ backgroundImage: "repeating-conic-gradient(from 0deg at 50% 50%, rgba(242,164,19,.2) 0 6deg, transparent 6deg 18deg)" }}
      />
      <div className="absolute inset-x-0 top-[14%] flex flex-col items-center">
        <p className="text-[0.4rem] font-extrabold tracking-[0.3em] text-[#7a1b5c] uppercase">Two families, one playlist</p>
        <p className="mt-2 text-[1.7rem] leading-none font-bold text-[#7a1b5c]">Dhruv</p>
        <p className="font-display text-[1rem] text-[#d6246e] italic">weds</p>
        <p className="text-[1.7rem] leading-none font-bold text-[#7a1b5c]">Khushi</p>
        <p className="mt-2 text-[0.45rem] font-bold tracking-[0.3em] text-[#d6246e]">28 · NOVEMBER · 2027</p>
      </div>
      <div className="absolute inset-x-[18%] bottom-[10%] grid aspect-square place-items-center rounded-full bg-[#7a1b5c]">
        <div className="size-[60%] rounded-full border border-dashed border-[#f2a413]" />
      </div>
    </div>
  );
}
