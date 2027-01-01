import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/ecard/ec-poonam";

/** The full moon is the stone of a gold ring; the couple's names stand inside it, the occasion below, over the lake. */
/** Letters that fit in the ring at full size: a Gujarati or Hindi letter with its signs is wider than a Latin one. */
const ROOM = { en: 8.4, gu: 6, hi: 4.9 };

export function PoonamCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), ""); // both names keep one size
  const day = f.date && [f.date.weekday, f.time].filter(Boolean);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pnm-scene" src={`${ART}/scene.webp`} alt="" width={1290} height={2580} loading="eager" fetchPriority="high" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pnm-glint" src={`${ART}/glint.webp`} alt="" width={387} height={174} loading="eager" />
      <div className="pnm-ring" style={fit(longest, ROOM[locale])}>
        {f.hosts && <p className="pnm-hosts" style={fit(f.hosts, 30)}>{f.hosts}</p>}
        {people.map((p, i) => (
          <div key={i} className="pnm-person">
            {i === 1 && <span className="pnm-amp">&amp;</span>}
            <h2 className="pnm-name">{p.name}</h2>
            {p.parents && <p className="pnm-parents">{p.parents}</p>}
          </div>
        ))}
      </div>
      <div className="pnm-facts" data-full={f.message.length + f.address.length + f.venue.length > 180 || undefined}>
        {f.message && <p className="pnm-message">{f.message}</p>}
        <p className="pnm-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony || s.ceremony}</p>
        {f.date && (
          <p className="pnm-date">
            <strong>{f.date.day} {f.date.month} {f.date.year}</strong>
            {day && day.length > 0 && <span>{day.join(", ")}</span>}
          </p>
        )}
        {f.venue && <p className="pnm-venue" style={fit(f.venue, 38)}>{f.venue}</p>}
        {f.address && <p className="pnm-address">{f.address}</p>}
      </div>
    </>
  );
}
