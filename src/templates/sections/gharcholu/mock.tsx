/** Compact, data-free miniature for the list of designs: the zari squares with the names on the ivory panel. */
export function GharcholuMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#be1e1a] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/gharcholu/cover.avif" />
          <img src="/templates/gharcholu/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[30%] flex flex-col items-center text-center text-[#2a0e0c]">
          <p className="font-display text-[0.42rem] text-[#a3150f]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Riya</p>
          <p className="font-display text-[0.7rem] leading-none text-[#a3150f]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Neel</p>
          <p className="mt-2 text-[0.42rem] text-[#2a0e0c]">14 February 2028</p>
        </div>
      </div>
    </div>
  );
}
