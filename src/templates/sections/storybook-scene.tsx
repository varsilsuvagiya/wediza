/**
 * Storybook backdrop: an original vector scene (dawn sky, lake-palace skyline, water, marble
 * balustrade and patterned floor) with garlands, hanging lanterns and floral corners.
 * Every colour comes from the active palette (CSS variables), so it follows any design or mix.
 */
export function StorybookScene() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {/* Sky → horizon → water → floor */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--w-accent2) 22%, var(--w-bg)) 0%, var(--w-bg) 34%, color-mix(in oklab, var(--w-accent) 14%, var(--w-bg)) 47%, color-mix(in oklab, #9aa6d6 26%, var(--w-bg)) 52%, color-mix(in oklab, #9aa6d6 14%, var(--w-bg)) 63%, var(--w-surface) 70%, var(--w-bg) 100%)",
        }}
      />
      {/* Distant hills */}
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 top-[37%] h-[9%] w-full">
        <path d="M0 60V38c30-10 60-22 95-14s55 6 85-6 65-16 100-4 60 14 120 0V60z" fill="color-mix(in oklab, #8f86b8 30%, var(--w-bg))" opacity="0.55" />
      </svg>
      {/* Palace skyline on the water: domes, chhatris and arcades */}
      <svg viewBox="0 0 400 80" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 top-[35%] h-[17%] w-full">
        <g fill="color-mix(in oklab, var(--w-accent) 30%, var(--w-surface))" stroke="color-mix(in oklab, var(--w-accent) 70%, var(--w-surface))" strokeWidth="0.7">
          <path d="M40 80V52h20v-8h6v-6a7 7 0 0 1 14 0v6h6v8h18v28z" />
          <path d="M104 80V44h10v-6l6-10 6 10v6h12V36a10 10 0 0 1 20 0v8h12v-6l6-10 6 10v6h10v36z" />
          <path d="M192 80V30h12v-8a14 14 0 0 1 28 0v8h12v50z" />
          <path d="M244 80V46h14v-6a8 8 0 0 1 16 0v6h16v-8l5-8 5 8v8h12v34z" />
          <path d="M312 80V54h16v-6a6 6 0 0 1 12 0v6h20v26z" />
        </g>
        <g fill="color-mix(in oklab, var(--w-accent) 62%, var(--w-surface))">
          {[60, 74, 112, 130, 148, 166, 204, 218, 232, 262, 280, 296, 324, 344].map((x) => (
            <rect key={x} x={x} y="62" width="4" height="9" rx="2" />
          ))}
        </g>
      </svg>
      {/* Reflection shimmer */}
      <div
        className="absolute inset-x-0 top-[52%] h-[12%] opacity-50"
        style={{ background: "repeating-linear-gradient(180deg, transparent 0 7px, color-mix(in oklab, var(--w-surface) 70%, transparent) 7px 8px)" }}
      />
      {/* Marble balustrade */}
      <div className="absolute inset-x-0 top-[64%] h-[9%]">
        <div className="absolute inset-x-0 top-0 h-[16%]" style={{ background: "color-mix(in oklab, var(--w-line) 55%, var(--w-surface))", boxShadow: "0 2px 0 color-mix(in oklab, var(--w-line) 70%, transparent)" }} />
        <div
          className="absolute inset-x-0 top-[16%] bottom-[12%]"
          style={{ background: "repeating-linear-gradient(90deg, color-mix(in oklab, var(--w-line) 45%, var(--w-surface)) 0 10px, transparent 10px 22px)" }}
        />
        <div className="absolute inset-x-0 bottom-0 h-[14%]" style={{ background: "color-mix(in oklab, var(--w-line) 55%, var(--w-surface))" }} />
      </div>
      {/* Patterned floor */}
      <div
        className="absolute inset-x-0 top-[73%] bottom-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--w-accent2) 18%, transparent) 0 6px, transparent 7px) 0 0 / 46px 46px, linear-gradient(180deg, color-mix(in oklab, var(--w-line) 22%, var(--w-surface)), var(--w-bg))",
        }}
      />
      <Garland />
      <Corner className="bottom-0 left-0" />
      <Corner className="right-0 bottom-0 -scale-x-100" />
    </div>
  );
}

/** Marigold garland swags with hanging brass lanterns. */
function Garland() {
  const lanterns = [14, 38, 62, 86];
  return (
    <svg viewBox="0 0 100 26" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[13%] w-full">
      <path d="M-2 1 Q12 11 26 2 Q38 11 50 2 Q62 11 74 2 Q88 11 102 1" fill="none" stroke="#e39a3b" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="0.9 0.5" />
      <path d="M-2 0.5 Q12 8 26 1 Q38 8 50 1 Q62 8 74 1 Q88 8 102 0.5" fill="none" stroke="color-mix(in oklab, var(--w-accent2) 80%, #fff)" strokeWidth="1" strokeDasharray="0.7 0.6" />
      {lanterns.map((x) => (
        <g key={x}>
          <line x1={x} y1="5" x2={x} y2="14" stroke="color-mix(in oklab, var(--w-accent) 80%, #000)" strokeWidth="0.25" />
          <path d={`M${x - 1.6} 14.5h3.2l0.7 1.2v4l-0.7 1.4h-3.2l-0.7-1.4v-4z`} fill="color-mix(in oklab, var(--w-accent) 85%, #fff)" stroke="color-mix(in oklab, var(--w-accent) 70%, #000)" strokeWidth="0.2" />
          <rect x={x - 0.9} y="16" width="1.8" height="3" rx="0.4" fill="#ffe7a8" opacity="0.9" />
          <line x1={x} y1="21" x2={x} y2="23.5" stroke="color-mix(in oklab, var(--w-accent) 80%, #000)" strokeWidth="0.25" />
        </g>
      ))}
    </svg>
  );
}

/** Blossom cluster for the lower corners. */
function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`absolute h-[22%] max-h-44 w-auto ${className}`}>
      {[
        [26, 96, 15], [52, 104, 11], [16, 70, 10], [44, 80, 8], [74, 110, 9],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={cx} cy={cy - r * 0.55} rx={r * 0.42} ry={r * 0.62} transform={`rotate(${a} ${cx} ${cy})`} fill={i % 2 ? "color-mix(in oklab, var(--w-accent2) 70%, #fff)" : "color-mix(in oklab, var(--w-accent2) 45%, #fff)"} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.22} fill="var(--w-accent)" />
        </g>
      ))}
      {[[8, 92, -30], [36, 64, 20], [66, 96, -10], [90, 116, 30]].map(([x, y, rot], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="3.6" transform={`rotate(${rot} ${x} ${y})`} fill="color-mix(in oklab, #6f9a5e 75%, var(--w-bg))" />
      ))}
    </svg>
  );
}
