import type { CSSProperties } from "react";
import { HeroArrangement } from "./art";

/** Marketing miniature of Rose Garden: roses spilling from the top-right over ivory paper, names left. Fixed colours; illustrative names. */
export function RoseMock() {
  const vars = {
    "--w-bg": "#FFF9F4",
    "--w-surface": "#FFFFFF",
    "--w-text": "#62434A",
    "--w-muted": "#536957",
    "--w-accent": "#C98791",
    "--w-accent2": "#A6AE98",
    "--w-line": "#D7B98A",
  } as CSSProperties;
  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#FFF9F4] text-[#62434A]"
      style={vars}
    >
      <HeroArrangement className="absolute -top-[4%] -right-[14%] w-[86%]" />
      <div className="absolute inset-x-[9%] bottom-[12%]">
        <p className="text-[0.42rem] font-semibold tracking-[0.22em] text-[#536957] uppercase">
          You are invited
        </p>
        <p className="font-display mt-1 text-[1.9rem] leading-[0.95] font-light">
          Ishaan
        </p>
        <p className="text-[0.8rem] text-[#8E5A63] italic">&amp;</p>
        <p className="font-display text-[1.9rem] leading-[0.95] font-light">
          Riya
        </p>
        <div className="mt-[6%] h-px w-[40%] bg-[#D7B98A]" />
        <p className="font-display mt-2 text-[0.8rem]">12 February 2028</p>
      </div>
    </div>
  );
}
