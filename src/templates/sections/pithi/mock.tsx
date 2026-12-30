/** Compact, data-free miniature for the list of designs: the flower ring, the names and the bowl of pithi. */
export function PithiMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fdf0c8] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/pithi/cover.avif" />
          <img src="/templates/pithi/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[22%] top-[21%] flex flex-col items-center text-center text-[#3a2408]">
          <p className="font-display text-[0.42rem] text-[#2f5d1e]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.2rem] leading-[1.05] text-[#9c3d06]">Hetvi</p>
          <p className="font-display text-[0.65rem] leading-none text-[#2f5d1e]">&amp;</p>
          <p className="font-display text-[1.2rem] leading-[1.05] text-[#9c3d06]">Parth</p>
          <p className="mt-2 text-[0.42rem]">18 February 2029</p>
        </div>
      </div>
    </div>
  );
}
