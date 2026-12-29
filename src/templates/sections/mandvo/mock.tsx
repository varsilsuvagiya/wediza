/** Compact, data-free miniature for the list of designs: the mandvo in the morning with the names between its posts. */
export function MandvoMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fdf7e4] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/mandvo/cover.avif" />
          <img src="/templates/mandvo/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[28%] flex flex-col items-center text-center text-[#17361f]">
          <p className="font-display text-[0.42rem] text-[#8f4706]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Dhruvi</p>
          <p className="font-display text-[0.7rem] leading-none text-[#8f4706]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Harsh</p>
          <p className="mt-2 text-[0.42rem] text-[#17361f]">6 December 2028</p>
        </div>
      </div>
    </div>
  );
}
