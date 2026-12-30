/** Compact, data-free miniature for the list of designs: the silk, the names and the open trunk. */
export function MameruMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fbf1dc] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/mameru/cover.avif" />
          <img src="/templates/mameru/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[24%] flex flex-col items-center text-center text-[#2f1a20]">
          <p className="font-display text-[0.42rem] text-[#a81a5b]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Krisha</p>
          <p className="font-display text-[0.7rem] leading-none text-[#a81a5b]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Dev</p>
          <p className="mt-2 text-[0.42rem] text-[#2f1a20]">22 January 2029</p>
        </div>
      </div>
    </div>
  );
}
