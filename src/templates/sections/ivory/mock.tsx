import type { CSSProperties } from "react";
import { ArchLine, Lotus } from "./art";

/** Marketing miniature of Ivory Dynasty: editorial hero with slim arch and numeral date. Decorative; fixed colours; illustrative names. */
export function IvoryMock() {
  const vars = { "--w-bg": "#F7F3EA", "--w-surface": "#FFFFFF", "--w-text": "#292722", "--w-line": "#C6A66A", "--w-accent": "#A88B54" } as CSSProperties;
  return (
    <div className="absolute inset-0 flex flex-col bg-[#F7F3EA] px-[9%] pt-[10%] text-[#292722]" style={vars}>
      <div className="absolute inset-[3%] border border-[#C6A66A]/60" />
      <div className="relative ml-auto aspect-[100/150] w-[46%]">
        <div className="absolute inset-[5%] grid place-items-end justify-items-center bg-white pb-[18%]" style={{ clipPath: "polygon(0% 100%, 0% 38%, 10% 16%, 30% 5%, 50% 0%, 70% 5%, 90% 16%, 100% 38%, 100% 100%)" }}>
          <Lotus className="w-[62%]" />
        </div>
        <ArchLine className="absolute inset-0 size-full" />
      </div>
      <p className="relative mt-[8%] text-[0.42rem] font-semibold tracking-[0.24em] text-[#74695C] uppercase">The wedding of</p>
      <p className="font-display relative mt-1 text-[1.9rem] leading-[0.95]">Aarav</p>
      <p className="relative text-[0.9rem] text-[#8a6f3f] italic">&amp;</p>
      <p className="font-display relative pl-[12%] text-[1.9rem] leading-[0.95]">Meera</p>
      <div className="relative mt-[8%] h-px bg-[#C6A66A]" />
      <p className="font-display relative mt-2 text-[1.1rem] font-light">14 · 02 · 28</p>
    </div>
  );
}
