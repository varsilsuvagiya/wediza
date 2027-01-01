import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of a name that fit across the card at full size. */
const ROOM = { en: 9.6, gu: 8, hi: 7.6 };

/** Two neighbours: everything of the first stands at the left edge under the left balcony, everything of the second at the right edge. */
export function JharokhaCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p, i) => { const t = (i ? "& " : "") + p.name; return t.length > a.length ? t : a; }, "");
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="jhk">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jhk-wall" src="/templates/ecard/ec-jharokha/wall.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="jhk-body" data-full={full || undefined} data-quiet={(!f.message && !f.venue) || undefined}>
        <header className="jhk-head">
          <p>{f.hosts ? <><b>{f.hosts}</b> <span>{s.inviteLine}</span></> : s.youAreInvited}</p>
          <p className="jhk-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
        </header>
        <div className="jhk-people" style={fit(longest, ROOM[locale])}>
          {people.map((p, i) => (
            <div key={i} className={i ? "jhk-right" : undefined}>
              <h2>{i === 1 && <span>&amp;</span>}{p.name}</h2>
              {p.parents && <p>{p.parents}</p>}
            </div>
          ))}
        </div>
        {f.message && <p className="jhk-message">{f.message}</p>}
        <div className="jhk-facts">
          {f.date && (
            <p className="jhk-date">
              <strong>{f.date.day}</strong>
              <span>{f.date.month}<br />{f.date.year}</span>
            </p>
          )}
          <div className="jhk-right">
            {when && <p className="jhk-when">{when}</p>}
            {f.venue && <p className="jhk-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
