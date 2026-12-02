import { Monogram } from "./art";

/** Compact, data-free miniature used on the marketing design catalogue. */
export function DakshinMock() {
  return (
    <div className="wzd-root wzd-mock absolute inset-0 overflow-hidden text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/dakshin/ganesh.webp" alt="" loading="lazy" decoding="async" className="absolute top-[10%] left-1/2 w-[16%] -translate-x-1/2" />
      <div className="absolute top-[24%] left-1/2 w-[64%] -translate-x-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img src="/templates/dakshin/envelope.webp" alt="" loading="lazy" decoding="async" className="w-full drop-shadow-lg" />
        <span className="absolute inset-0 flex items-center justify-center">
          <Monogram groom="Aarav" bride="Meera" className="size-9" />
        </span>
      </div>
      <p className="font-display absolute inset-x-0 bottom-[16%] text-[0.7rem] font-semibold tracking-[0.15em] uppercase">You&apos;re invited</p>
      <p className="font-display absolute inset-x-0 bottom-[11%] text-[0.4rem] text-[#3d0f17]/80 italic">Aarav &amp; Meera</p>
    </div>
  );
}
