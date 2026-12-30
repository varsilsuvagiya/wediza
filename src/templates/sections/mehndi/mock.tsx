/** Compact, data-free miniature for the list of designs: the henna medallion, the names and the two palms. */
export function MehndiMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fbf1dc] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/mehndi/cover.avif" />
          <img src="/templates/mehndi/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[24%] flex flex-col items-center text-center text-[#2f1a20]">
          <p className="font-display text-[0.42rem] text-[#8a3216]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Tanvi</p>
          <p className="font-display text-[0.7rem] leading-none text-[#8a3216]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Neel</p>
          <p className="mt-2 text-[0.42rem] text-[#2f1a20]">14 February 2029</p>
        </div>
      </div>
    </div>
  );
}
