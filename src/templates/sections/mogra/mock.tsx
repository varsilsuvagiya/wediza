/** Compact, data-free miniature for the list of designs: the moon between jasmine strands, with the names in it. */
export function MograMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0c2b31] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/mogra/cover.avif" />
          <img src="/templates/mogra/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[18%] top-[27.5%] flex flex-col items-center text-center text-[#0f3d44]">
          <p className="font-display text-[0.42rem] text-[#6d531a]">Shubh Vivah</p>
          <p className="font-display mt-2 text-[1.3rem] leading-[1.04]">Ishita</p>
          <p className="font-display text-[0.7rem] leading-none text-[#6d531a]">&amp;</p>
          <p className="font-display text-[1.3rem] leading-[1.04]">Dhaval</p>
          <p className="mt-2 text-[0.42rem]">18 February 2029</p>
        </div>
      </div>
    </div>
  );
}
