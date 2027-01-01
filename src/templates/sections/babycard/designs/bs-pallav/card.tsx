import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A profile left open among indigo leaves; the page of her shoulders carries the words, the two names stepped across it. */
export function Card({ f, s }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const facts = Boolean(f.date || f.time || f.venue || f.address);
  const full = longest.length > 14 || f.venue.length + f.address.length + f.hosts.length > 100;
  return (
    <div className="plv" data-full={full || undefined} data-bare={!facts || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="plv-art" src="/templates/babycard/bs-pallav/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="plv-words">
        {f.blessing && <p className="plv-blessing">{f.blessing}</p>}
        <p className="plv-open">{f.opening}</p>
        <h2 data-one={people.length < 2 || undefined} style={fit(longest, 10)}>
          {people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>)}
        </h2>
        <p className="plv-ceremony" style={fit(f.ceremony, 22)}>{f.ceremony}</p>
        {facts && (
          <div className="plv-facts">
            {(f.venue || f.address) && (
              <div className="plv-place">
                {f.venue && <p className="plv-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
            {(f.date || f.time) && (
              <div className="plv-date">
                {f.date && <p className="plv-big">{f.date.day} {f.date.month} {f.date.year}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
          </div>
        )}
        {f.message && !full && <p className="plv-message">{f.message}</p>}
        {f.hosts && <p className="plv-hosts">{s.hosts} <strong>{f.hosts}</strong></p>}
      </div>
    </div>
  );
}
