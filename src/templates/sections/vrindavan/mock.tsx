/** Compact, data-free miniature used on the marketing design catalogue. */
export function VrindavanMock() {
  return (
    <div className="wzv-mock absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/vrindavan/card-cover.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <p className="font-display absolute inset-x-0 top-[71%] text-center text-[0.85rem]">Aarav &amp; Meera</p>
      <p className="font-display absolute inset-x-0 top-[78%] text-center text-[0.45rem]">23 January 2027</p>
    </div>
  );
}
