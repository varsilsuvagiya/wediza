/** Compact, data-free miniature for the list of designs: the marble arch with the names inside. */
export function AarasMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#f6f1e8] [container-type:size]">
      {/* The box keeps the shape of the picture and covers the screen (a phone frame is taller, so the sides are trimmed). */}
      <div className="absolute top-0 left-1/2 aspect-[480/853] w-[max(100cqw,56.272cqh)] -translate-x-1/2">
        <picture>
          <source type="image/avif" srcSet="/templates/aaras/cover.avif" />
          <img src="/templates/aaras/cover.webp" alt="" width={480} height={853} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        </picture>
        <div className="absolute inset-x-[20%] top-[36%] flex flex-col items-center text-center text-[#6e1f2a]">
          <p className="font-display text-[0.42rem] text-[#8f4710]">Jai Jinendra</p>
          <p className="font-display mt-2 text-[1.35rem] leading-[1.02]">Diya</p>
          <p className="font-display text-[0.7rem] leading-none text-[#8f4710]">&amp;</p>
          <p className="font-display text-[1.35rem] leading-[1.02]">Manan</p>
          <p className="mt-2 text-[0.42rem] text-[#3b322a]">18 February 2028</p>
        </div>
      </div>
    </div>
  );
}
