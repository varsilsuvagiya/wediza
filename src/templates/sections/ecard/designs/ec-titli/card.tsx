import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit across the card at full name size. */
const ROOM = { en: 10, gu: 6.2, hi: 5.9 };

/** The clear cells of a glasswing butterfly carry the date; names stand above it, the place beside the lavender. */
export function TitliCard({ f, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), ""); // both names keep one size
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ttl-scene" src="/templates/ecard/ec-titli/scene.webp" alt="" width={1290} height={2580} loading="eager" fetchPriority="high" />
      <div className="ttl-top" style={fit(longest, ROOM[locale])} data-full={f.message.length > 90 || undefined}>
        {people.map((p, i) => (
          <div key={i}>
            <h2 className="ttl-name">{i === 1 && <span className="ttl-amp">&amp; </span>}{p.name}</h2>
            {p.parents && <p className="ttl-parents">{p.parents}</p>}
          </div>
        ))}
        {f.message && <p className="ttl-message">{f.message}</p>}
      </div>
      {f.date && (
        <div className="ttl-wings">
          <p className="ttl-day">{f.date.day}</p>
          <p className="ttl-month"><span style={fit(f.date.month, 8)}>{f.date.month}</span> <span>{f.date.year}</span></p>
          <p className="ttl-weekday" style={fit(f.date.weekday, 8)}>{f.date.weekday}</p>
          {f.time && <p className="ttl-time" style={fit(f.time, 8)}>{f.time}</p>}
        </div>
      )}
      <div className="ttl-place" data-full={f.venue.length + f.address.length > 75 || undefined}>
        <p className="ttl-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
        {f.venue && <p className="ttl-venue">{f.venue}</p>}
        {f.address && <p className="ttl-address">{f.address}</p>}
        {f.hosts && <p className="ttl-hosts">{f.hosts}</p>}
      </div>
    </>
  );
}
