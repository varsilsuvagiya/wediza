/**
 * The small decorative layers of the page. Positions are computed from the index exactly as in the original, so the server and the
 * browser draw the same thing.
 */

/** Stars over the Rann, in the opening's sky. */
export function Stars() {
  return (
    <div className="stars" aria-hidden="true">
      {Array.from({ length: 46 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 53 + 7) % 52}%`, "--d": `${(-(i % 9) * 0.6).toFixed(1)}s`, "--s": `${1 + (i % 3)}px` } as React.CSSProperties} />
      ))}
    </div>
  );
}

/** Mirror-work catching the lamplight inside the bhunga. */
export function Glints() {
  return (
    <div className="glints">
      {Array.from({ length: 34 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 29 + 5) % 96}%`, top: `${(i * 41 + 9) % 88}%`, "--d": `${(-(i % 7) * 0.45).toFixed(2)}s` } as React.CSSProperties} />
      ))}
    </div>
  );
}

/** Sky lanterns rising over the village at the end. */
export function SkyLanterns() {
  return (
    <div className="sky-lanterns" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 23 + 6) % 94}%`, "--t": `${11 + (i % 5) * 2.5}s`, "--d": `${(-(i * 1.7) % 14).toFixed(1)}s`, "--s": 0.6 + (i % 3) * 0.25 } as React.CSSProperties} />
      ))}
    </div>
  );
}
