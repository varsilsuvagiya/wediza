/** Compact, data-free miniature for the list of designs: the toran, the mirror medallion with the names and the two peacocks. */
export function AbhlaMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#1b1846] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/abhla/cover.avif" />
          <img src="/templates/abhla/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[24%] top-[31%] flex flex-col items-center text-center text-[#fdf0d8]">
          <p className="font-display text-[0.4rem] text-[#ffc247]">Shubh Vivah</p>
          <p className="font-display mt-1 text-[1.05rem] leading-[1.02] text-[#ffc247]">Devanshi</p>
          <p className="font-display text-[0.6rem] leading-none">&amp;</p>
          <p className="font-display text-[1.05rem] leading-[1.02] text-[#ffc247]">Harshil</p>
          <p className="mt-1 text-[0.4rem]">24 November 2029</p>
        </div>
      </div>
    </div>
  );
}
