/** Compact, data-free miniature for the list of designs: the lit havan kund and its seven sparks under the names. */
export function AgniMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#1e0d0a] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/agni/cover.avif" />
          <img src="/templates/agni/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[18%] top-[13%] flex flex-col items-center text-center text-[#fff1d8]">
          <p className="text-[0.42rem] text-[#ffc65c]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.15rem] leading-[1.05] text-[#ffd98a]">Vaidehi</p>
          <p className="font-display text-[0.65rem] leading-none">&amp;</p>
          <p className="font-display text-[1.15rem] leading-[1.05] text-[#ffd98a]">Aarav</p>
          <p className="mt-2 text-[0.42rem]">Dwarka, 2029</p>
        </div>
      </div>
    </div>
  );
}
