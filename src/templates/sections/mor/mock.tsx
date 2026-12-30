/** Compact, data-free miniature for the list of designs: the open tail, the names in the oval and the peacock. */
export function MorMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fbf5e6] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/mor/cover.avif" />
          <img src="/templates/mor/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[24%] top-[35%] flex flex-col items-center text-center text-[#0d2b33]">
          <p className="font-display text-[0.42rem] text-[#0f6b52]">Shri Ganeshaya Namah</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02] text-[#0b4f6c]">Urvi</p>
          <p className="font-display text-[0.7rem] leading-none text-[#0f6b52]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02] text-[#0b4f6c]">Devarsh</p>
          <p className="mt-2 text-[0.42rem]">11 May 2029</p>
        </div>
      </div>
    </div>
  );
}
