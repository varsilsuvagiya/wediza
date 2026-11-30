/**
 * Ambient falling petals (CSS only, no JS). Few elements, GPU transforms, hidden for
 * reduced-motion users by the global media query, and pointer-events disabled.
 */
const petals = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 1.7) % 12,
  duration: 11 + ((i * 5) % 8),
  size: 10 + ((i * 7) % 9),
  hue: i % 3,
}));

export function Petals() {
  return (
    <div className="w-petals pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden>
      {petals.map((p, i) => (
        <span
          key={i}
          className="w-petal absolute -top-8 block rounded-[60%_0_60%_0]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.8,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            background: p.hue === 0 ? "var(--w-accent)" : p.hue === 1 ? "color-mix(in oklab, var(--w-accent) 60%, #f6c453)" : "var(--w-accent2)",
            opacity: 0.55,
          }}
        />
      ))}
    </div>
  );
}
