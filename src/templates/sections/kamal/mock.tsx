/** Compact, data-free miniature for the list of designs: the pond, the open lotus and the names above it. */
export function KamalMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0f3d46] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/kamal/cover.avif" />
          <img src="/templates/kamal/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[17%] flex flex-col items-center text-center text-[#fdf1da]">
          <p className="font-display text-[0.42rem] text-[#f0cd7a]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Devanshi</p>
          <p className="font-display text-[0.7rem] leading-none text-[#f3a9c0]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Parth</p>
          <p className="mt-2 text-[0.42rem]">23 November 2028</p>
        </div>
      </div>
    </div>
  );
}
