/** Compact, data-free miniature for the list of designs: two kites over the rooftops and the names. */
export function PatangMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#cfeafb] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/patang/cover.avif" />
          <img src="/templates/patang/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[18%] top-[29%] flex flex-col items-center text-center text-[#14304f]">
          <p className="font-display text-[0.42rem] text-[#0a5f69]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.2rem] leading-[1.05] text-[#a81f17]">Krisha</p>
          <p className="font-display text-[0.65rem] leading-none text-[#0a5f69]">&amp;</p>
          <p className="font-display text-[1.2rem] leading-[1.05] text-[#a81f17]">Meet</p>
          <p className="mt-2 text-[0.42rem]">21 January 2029</p>
        </div>
      </div>
    </div>
  );
}
