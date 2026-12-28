/** Compact, data-free miniature for the list of designs: the enamel doorway with the names in the ivory chamber. */
export function MeenakariMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#06393b] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed), so the words stay in the doorway. */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/meenakari/cover.avif" />
          <img src="/templates/meenakari/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[36%] flex flex-col items-center text-center text-[#6b1428]">
          <p className="font-display text-[0.42rem] text-[#8a5c16] italic">Together with their families</p>
          <p className="font-display mt-1 text-[1.35rem] leading-[1.02] italic">Riddhi</p>
          <p className="font-display text-[0.7rem] leading-none text-[#94641d] italic">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02] italic">Harshil</p>
          <p className="mt-1.5 text-[0.42rem] text-[#0c4643]">17 December 2027</p>
        </div>
      </div>
    </div>
  );
}
