/** Marketing miniature of Velvet Maharaja: the opened velvet box with its parchment card. Decorative; fixed colours. */
export function VelvetMock() {
  const gold = "#B99554";
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "radial-gradient(ellipse at 30% 20%, #641D32 0%, #4A1425 65%, #30131c 100%)" }} aria-hidden>
      <div className="absolute inset-x-[14%] top-[10%] bottom-[10%]" style={{ background: "#641D32", border: `1px solid ${gold}` }}>
        <div className="absolute inset-[7%] flex flex-col items-center justify-center text-center" style={{ background: "#EDE1CB", color: "#30231D" }}>
          <div className="absolute inset-1.5" style={{ border: `1px solid ${gold}` }} />
          <svg viewBox="0 0 40 40" className="size-9" style={{ color: gold }}>
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx="20" cy="20" rx="18" ry="8" fill="none" stroke="currentColor" strokeWidth="0.4" transform={`rotate(${i * 20} 20 20)`} />
            ))}
            <circle cx="20" cy="20" r="9" fill="#4A1425" stroke="currentColor" strokeWidth="0.6" />
            <text x="20" y="23.5" textAnchor="middle" fontSize="9" fill="#D1B477" fontFamily="serif">
              A&amp;R
            </text>
          </svg>
          <p className="mt-2 font-serif text-[0.95rem] leading-tight" style={{ color: "#641D32" }}>
            Aarav
            <br />
            <span className="text-[0.6rem]" style={{ color: "#7A5C2A" }}>&amp;</span>
            <br />
            Riya
          </p>
          <p className="mt-1.5 text-[0.45rem] uppercase tracking-[0.2em]" style={{ color: "#7A5C2A" }}>
            12 · 02 · 2027
          </p>
        </div>
      </div>
    </div>
  );
}
