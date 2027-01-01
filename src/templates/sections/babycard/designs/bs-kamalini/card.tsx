import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Lines of light: a mother seated in a lotus on the water, and the words as if they floated on it. */
export function Card({ f, s }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const long = longest.length > 12;
  const facts = Boolean(f.date || f.venue || f.address);
  return (
    <div className="kml" data-long={long || undefined} data-bare={!facts || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kml-art" src="/templates/babycard/bs-kamalini/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {f.blessing && <p className="kml-blessing">{f.blessing}</p>}
      <div className="kml-words">
        <p className="kml-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
        <p className="kml-honour">{f.honour}</p>
        <h2 style={fit(longest, 12)}>
          {people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>)}
        </h2>
        {f.date && (
          <div className="kml-date">
            <p><span>{f.date.weekday}</span>{f.time && <span>{f.time}</span>}</p>
            <b>{f.date.day}</b>
            <p><span>{f.date.month}</span><span>{f.date.year}</span></p>
          </div>
        )}
        {f.venue && <p className="kml-venue">{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
        {f.hosts ? <p className="kml-hosts">{s.hosts} <strong>{f.hosts}</strong></p> : !facts && <p className="kml-hosts">{s.awaiting}</p>}
      </div>
    </div>
  );
}
