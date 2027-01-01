import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A paper-cut mother whose hair is one red hibiscus; the words stand under the sweep of her saree. */
export function Card({ f, s }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const facts = Boolean(f.date || f.time || f.venue || f.address);
  const full = f.venue.length + f.address.length + f.hosts.length > 90;
  return (
    <div className="jsd" data-full={full || undefined} data-bare={!facts || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jsd-art" src="/templates/babycard/bs-jasud/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {f.blessing && <p className="jsd-blessing">{f.blessing}</p>}
      <div className="jsd-words">
        <p className="jsd-open">{f.opening}</p>
        <p className="jsd-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        <p className="jsd-honour">{f.honour}</p>
        <h2 style={fit(longest, 13)}>
          {people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>)}
        </h2>
        {facts && (
          <div className="jsd-facts">
            {f.date && (
              <div className="jsd-date">
                <b>{f.date.day}</b>
                <p>{f.date.month} {f.date.year}</p>
                <p>{f.date.weekday}</p>
              </div>
            )}
            <div className="jsd-place">
              {f.time && <p className="jsd-time">{s.onwards(f.time)}</p>}
              {f.venue && <p className="jsd-venue">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          </div>
        )}
        {f.hosts && <p className="jsd-hosts">{s.hosts} <strong>{f.hosts}</strong></p>}
      </div>
    </div>
  );
}
