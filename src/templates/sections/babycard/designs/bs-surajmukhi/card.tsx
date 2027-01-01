import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** A bee leaves the tall sunflower; its dotted path ends at the date. Drawn here, so it goes when there is no date. */
function BeePath() {
  return (
    <svg className="sjm-bee" viewBox="0 0 300 230" aria-hidden="true">
      <path d="M30 34C78 4 128 30 112 74S48 96 66 134s92 58 222 44" fill="none" stroke="#f4b41a" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 12" />
      <g transform="translate(24 42) rotate(-150) scale(1.35)">
        <path d="M2-7C-10-34-36-34-30-16-27-7-12-4 2-7ZM8-7C10-32 34-38 34-20 34-9 20-5 8-7Z" fill="#fff4d6" fillOpacity="0.92" stroke="#c9a66a" strokeWidth="1" />
        <ellipse rx="21" ry="12.5" fill="#ffc52e" stroke="#ffe7a6" strokeWidth="1.5" />
        <path d="M-9-11.3C-5-4-5 4-9 11.3-12 10-14 9-16 8-12 3-12-3-16-8-14-9-12-10-9-11.3ZM5-12C9-5 9 5 5 12 2 12.5 0 12.5-3 12.4 1 5 1-5-3-12.4 0-12.5 2-12.5 5-12Z" fill="#3a2110" />
        <circle cx="21" cy="0" r="8.5" fill="#3a2110" />
        <path d="M26-6c4-4 7-5 11-5M27 4c5 1 8 3 10 6" fill="none" stroke="#3a2110" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** A cane swing among sunflowers at dusk. The words stand in the evening air, set to the right. */
export function Card({ f, s }: CardDesignProps) {
  const long = f.names.length > 34;
  return (
    <div className="sjm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sjm-art" src="/templates/babycard/bs-surajmukhi/dusk.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="sjm-text" data-long={long || undefined} data-bare={!f.date || undefined}>
        <div>
          {f.blessing && <p className="sjm-gold">{f.blessing}</p>}
          {!long && <p>{s.joinUs}</p>}
          <p className="sjm-ceremony" style={size(f.ceremony, 12)}>{f.ceremony}</p>
        </div>
        {f.names && (
          <div>
            <p className="sjm-gold">{f.honour}</p>
            {f.first && <p className="sjm-name" style={size(f.first, 10)}>{f.first}</p>}
            {f.second && <p className="sjm-name" style={size(f.second, 9)}>{f.first && <span>&amp; </span>}{f.second}</p>}
          </div>
        )}
        {f.date && (
          <div className="sjm-date">
            <BeePath />
            <p className="sjm-day">{f.date.day}</p>
            <div>
              <p className="sjm-month">{f.date.month} {f.date.year}</p>
              <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
            </div>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="sjm-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts && <p>{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
