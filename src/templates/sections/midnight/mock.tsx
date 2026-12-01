/** Marketing miniature of Midnight Royale. Decorative; fixed colours; illustrative names. */
const STAR = "M0 -1C0.1 -0.25 0.25 -0.1 1 0C0.25 0.1 0.1 0.25 0 1C-0.1 0.25 -0.25 0.1 -1 0C-0.25 -0.1 -0.1 -0.25 0 -1Z";
const dots = [[12, 10], [30, 22], [80, 14], [64, 30], [18, 48], [88, 52], [8, 78], [72, 86], [40, 92], [92, 72]];

export function MidnightMock() {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i * 7.5 * Math.PI) / 180;
    return [Math.round(Math.cos(a) * 88 * 10) / 10, Math.round(Math.sin(a) * 88 * 10) / 10, Math.round(Math.cos(a) * 95 * 10) / 10, Math.round(Math.sin(a) * 95 * 10) / 10];
  });
  return (
    <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 90% 60% at 75% 10%, #243B67 0%, #0A1225 65%)" }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="0.5" fill={i % 3 ? "#F5F0E6" : "#D6B66D"} opacity="0.7" />
        ))}
      </svg>
      <div className="absolute top-[5%] right-[8%] size-[18%] rounded-full" style={{ background: "#F5F0E6", boxShadow: "0 0 24px 8px rgba(245,240,230,0.25)" }} />
      <svg viewBox="-100 -100 200 200" className="absolute top-1/2 left-1/2 w-[92%] -translate-x-1/2 -translate-y-1/2">
        <circle r="97" fill="none" stroke="#D6B66D" strokeWidth="1" />
        <circle r="84" fill="none" stroke="#D6B66D" strokeWidth="0.6" />
        {ticks.map(([a, b, c, d], i) => (
          <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#D6B66D" strokeWidth="0.6" />
        ))}
        {[0, 90, 180, 270].map((r) => (
          <path key={r} d={STAR} fill="#D6B66D" transform={`rotate(${r}) translate(0 -72) scale(5)`} />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ fontFamily: "var(--wf-gilda), Georgia, serif" }}>
        <p className="text-[0.5rem] tracking-[0.25em] uppercase" style={{ color: "#D6B66D" }}>The wedding of</p>
        <p className="mt-2 text-2xl leading-none" style={{ color: "#F5F0E6" }}>Aarav</p>
        <p className="my-1 text-xs" style={{ color: "#D6B66D" }}>&amp;</p>
        <p className="text-2xl leading-none" style={{ color: "#F5F0E6" }}>Meera</p>
        <p className="mt-3 text-[0.55rem]" style={{ color: "#E9D9AE" }}>14 · 02 · 2027</p>
      </div>
    </div>
  );
}
