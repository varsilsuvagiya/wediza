/** Compact, data-free miniature for the list of designs: the rangoli, the names and the plate of powders. */
export function RangoliMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#ead7b4] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/rangoli/cover.avif" />
          <img src="/templates/rangoli/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[24%] top-[36.5%] flex flex-col items-center text-center text-[#3b1f24]">
          <p className="font-display text-[0.42rem] text-[#0a5c58]">Shubh Vivah</p>
          <p className="font-display mt-1.5 text-[1.05rem] leading-[1.05] text-[#a3124e]">Riddhi</p>
          <p className="font-display text-[0.6rem] leading-none text-[#0a5c58]">&amp;</p>
          <p className="font-display text-[1.05rem] leading-[1.05] text-[#a3124e]">Yash</p>
          <p className="mt-1.5 text-[0.4rem]">21 January 2029</p>
        </div>
      </div>
    </div>
  );
}
