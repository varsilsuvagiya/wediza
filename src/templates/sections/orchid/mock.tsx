import type { CSSProperties } from "react";
import { Branch } from "./art";

/** Marketing miniature of Orchid Elegance: a white orchid cascading down the left, names right. Fixed colours; illustrative names. */
export function OrchidMock() {
  const vars = {
    "--w-bg": "#FFFEFA",
    "--w-surface": "#F5F3EC",
    "--w-text": "#343630",
    "--w-muted": "#6E6A60",
    "--w-accent": "#687B69",
    "--w-accent2": "#A8B5A0",
    "--w-line": "#D5C19A",
  } as CSSProperties;
  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#FFFEFA] text-[#343630]"
      style={vars}
    >
      <Branch className="absolute -top-[2%] -left-[6%] w-[46%]" />
      <div className="absolute top-[28%] right-[8%] border-t border-r border-[#D5C19A] pt-3 pr-3 text-right">
        <p className="text-[0.4rem] font-semibold tracking-[0.2em] text-[#6E6A60] uppercase">
          You are invited
        </p>
        <p className="font-display mt-1 text-[1.7rem] leading-[0.95] font-light">
          Aarav
        </p>
        <p className="text-[0.75rem] text-[#687B69] italic">&amp;</p>
        <p className="font-display text-[1.7rem] leading-[0.95] font-light">
          Meera
        </p>
        <p className="font-display mt-2 text-[0.75rem]">23 . 01 . 2027</p>
      </div>
    </div>
  );
}
