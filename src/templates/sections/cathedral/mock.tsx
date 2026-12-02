/** Compact, data-free miniature used on the marketing design catalogue. */
export function CathedralMock() {
  return (
    <div className="wzc-mock absolute inset-0 overflow-hidden text-center">
      <div className="absolute inset-x-0 top-[16%] px-3">
        <p className="text-[0.3rem] tracking-[0.35em] text-white/80 uppercase">
          Together with their families
        </p>
        <p className="font-display mt-4 text-[2.3rem] leading-none italic">
          Aarav
        </p>
        <div className="my-2 flex items-center justify-center gap-1.5" aria-hidden>
          <span className="h-px w-5 bg-white/60" />
          <span className="font-display text-[0.5rem] italic">and</span>
          <span className="h-px w-5 bg-white/60" />
        </div>
        <p className="font-display text-[2.3rem] leading-none italic">Meera</p>
        <p className="mx-auto mt-5 max-w-[80%] text-[0.28rem] leading-relaxed tracking-[0.3em] text-white/70 uppercase">
          Request the pleasure of your presence
        </p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img
        src="/templates/cathedral/seal.webp"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute bottom-[7%] left-1/2 w-[22%] -translate-x-1/2"
      />
    </div>
  );
}
