/** Compact, data-free miniature used on the marketing design catalogue. */
export function KesarMock() {
  return (
    <div className="wzks-mock absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/kesar/hero.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-x-0 top-[8%] flex flex-col items-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img src="/templates/kesar/ganesh.webp" alt="" loading="lazy" className="size-8 object-contain" />
        <p className="wzks-mock-name mt-3">Aarav</p>
        <p className="wzks-mock-with">with</p>
        <p className="wzks-mock-name">Meera</p>
      </div>
    </div>
  );
}
