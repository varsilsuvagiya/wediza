/** Compact, data-free miniature for the list of designs: the two elephants, the garland arch and the names. */
export function GajaMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fbf3e2] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/gaja/cover.avif" />
          <img src="/templates/gaja/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[29%] flex flex-col items-center text-center text-[#3b0d14]">
          <p className="font-display text-[0.42rem] text-[#7a5008]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.05rem] leading-[1.1] text-[#8c0b28]">Nandini</p>
          <p className="font-display text-[0.65rem] leading-none text-[#7a5008]">&amp;</p>
          <p className="font-display text-[1.05rem] leading-[1.1] text-[#8c0b28]">Rudra</p>
          <p className="mt-2 text-[0.42rem]">11 February 2029</p>
        </div>
      </div>
    </div>
  );
}
