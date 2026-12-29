/** Compact, data-free miniature for the list of designs: the open letter with the names and the thali at its foot. */
export function KankavatiMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#7d1a14] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/kankavati/cover.avif" />
          <img src="/templates/kankavati/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[28%] flex flex-col items-center text-center text-[#3a140f]">
          <p className="font-display text-[0.42rem] text-[#a8231a]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Mansi</p>
          <p className="font-display text-[0.7rem] leading-none text-[#a8231a]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Jaimin</p>
          <p className="mt-2 text-[0.42rem] text-[#3a140f]">28 November 2028</p>
        </div>
      </div>
    </div>
  );
}
