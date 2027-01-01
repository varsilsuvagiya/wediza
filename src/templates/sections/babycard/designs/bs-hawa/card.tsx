import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A dupatta in the breeze: the occasion sits in its curl, the names and a tall date column stand in the still air below. */
export function Card({ f, s }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const facts = Boolean(f.date || f.time || f.venue || f.address);
  const full = longest.length > 14 || f.venue.length + f.address.length + f.hosts.length > 100;
  return (
    <div className="hwa" data-full={full || undefined} data-bare={!facts || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hwa-art" src="/templates/babycard/bs-hawa/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="hwa-curl">
        {f.blessing && <p className="hwa-blessing">{f.blessing}</p>}
        <p className="hwa-ceremony" style={fit(f.ceremony, 13)}>{f.ceremony}</p>
      </div>
      <div className="hwa-words">
        <p className="hwa-honour">{f.honour}</p>
        <div className="hwa-row">
          <h2 style={fit(longest, full ? 11 : 7)}>
            {people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>)}
          </h2>
          {f.date && (
            <div className="hwa-date">
              <b>{f.date.day}</b>
              <p>{f.date.month}</p>
              <p>{f.date.year}</p>
            </div>
          )}
        </div>
        {(f.time || f.venue || f.address) && (
          <div className="hwa-place">
            {(f.date || f.time) && <p className="hwa-time">{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>}
            {f.venue && <p className="hwa-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {(f.message && !full) || f.hosts ? (
          <div className="hwa-foot">
            {f.message && !full && <p>{f.message}</p>}
            {f.hosts && <p>{s.hosts} <strong>{f.hosts}</strong></p>}
          </div>
        ) : !facts && <p className="hwa-foot">{s.awaiting}</p>}
      </div>
    </div>
  );
}
