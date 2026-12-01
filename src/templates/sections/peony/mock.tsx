import type { CSSProperties } from "react";
import { PEONY } from "./art";

/** Marketing miniature of Blush Bloom: the peony bleeding off the right edge, names left. Fixed colours; illustrative names. */
export function PeonyMock() {
  const vars = {
    "--w-bg": "#FFF8EF",
    "--w-text": "#754957",
    "--w-muted": "#6E5560",
    "--w-accent": "#D994A5",
    "--w-line": "#D6B47C",
  } as CSSProperties;
  return (
    <div
      className="absolute inset-0 overflow-hidden text-[#754957]"
      style={{
        ...vars,
        background:
          "radial-gradient(ellipse 70% 60% at 75% 40%, #F6DCE0, #FFF8EF 70%)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
      <img
        src={PEONY.bloom.src}
        width={PEONY.bloom.w}
        height={PEONY.bloom.h}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute top-[8%] -right-[38%] w-[110%] max-w-none drop-shadow-[0_10px_14px_rgba(117,73,87,0.25)]"
      />
      <div className="absolute bottom-[12%] left-[8%]">
        <p className="text-[0.4rem] font-semibold tracking-[0.2em] text-[#6E5560] uppercase">
          You are invited
        </p>
        <p className="font-display mt-1 text-[1.9rem] leading-[0.9]">Aarav</p>
        <p className="font-display text-[0.9rem] text-[#A86B7D] italic">
          &amp;
        </p>
        <p className="font-display text-[1.9rem] leading-[0.9] italic">Meera</p>
        <p className="font-display mt-2 text-[0.7rem]">23 · 01 · 2027</p>
      </div>
    </div>
  );
}
