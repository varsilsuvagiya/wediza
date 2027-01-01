import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit across the ruby's table at full size. */
const ROOM = { en: 6.9, gu: 5.4, hi: 4.9 };

/** Nine real navratna stones in a deco frame: the names are cut into the ruby, date and place stand either side of a gold axis. */
export function NavratnaCard({ f, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), ""); // both names keep one size
  const place = f.venue || f.address;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="nvr-scene" src="/templates/ecard/ec-navratna/scene.webp" alt="" width={1290} height={2580} loading="eager" fetchPriority="high" />
      <div className="nvr-top" data-full={f.message.length > 90 || undefined}>
        {f.hosts && <p className="nvr-hosts">{f.hosts}</p>}
        <p className="nvr-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
        {f.message && <p className="nvr-message">{f.message}</p>}
      </div>
      <div className="nvr-ruby" style={fit(longest, ROOM[locale])}>
        {people.map((p, i) => (
          <div key={i} className="nvr-person">
            <h2 className="nvr-name">{p.name}</h2>
            {p.parents && <p className="nvr-parents">{p.parents}</p>}
          </div>
        ))}
      </div>
      <div className="nvr-facts" data-full={f.venue.length + f.address.length > 75 || undefined} data-solo={!place || undefined}>
        {f.date && (
          <div className="nvr-when">
            <p className="nvr-day">{f.date.day}</p>
            <div>
              <p className="nvr-month">{f.date.month} {f.date.year}</p>
              <p className="nvr-small">{f.date.weekday}</p>
              {f.time && <p className="nvr-small">{f.time}</p>}
            </div>
          </div>
        )}
        {place && (
          <div className="nvr-where">
            {f.venue && <p className="nvr-venue">{f.venue}</p>}
            {f.address && <p className="nvr-small">{f.address}</p>}
          </div>
        )}
      </div>
    </>
  );
}
