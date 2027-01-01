import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit across the card at full name size. */
const ROOM = { en: 9, gu: 5.4, hi: 4.9 };

/** A braided rose-gold band lies across white and rose marble. The names run along it, one on each side: the band is their "&". */
export function GulabGoldCard({ f, s, locale }: CardDesignProps) {
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const size = fit(longest, ROOM[locale]);
  const when = f.date ? [f.date.weekday, f.time].filter(Boolean).join(", ") : f.time;
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="gg" data-full={full || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="gg-scene" src="/templates/ecard/ec-gulab-gold/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="gg-top">
        <p>{f.hosts ? <><b>{f.hosts}</b><br />{s.inviteLine}</> : <b>{s.youAreInvited}</b>}</p>
        <p className="gg-ceremony gg-foil" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
      </div>
      <div className="gg-along gg-first" style={size}>
        {f.firstParents && <p className="gg-parents">{f.firstParents}</p>}
        <h2 className="gg-foil">{f.first}</h2>
      </div>
      <div className="gg-along gg-second" style={size}>
        {f.second && <h2 className="gg-foil">{f.second}</h2>}
        {f.secondParents && <p className="gg-parents">{f.secondParents}</p>}
      </div>
      <div className="gg-facts">
        {f.message && <p className="gg-message">{f.message}</p>}
        {f.date && <p className="gg-date gg-foil">{f.date.day} {f.date.month} {f.date.year}</p>}
        {when && <p className="gg-when">{when}</p>}
        {f.venue && <p className="gg-venue" style={fit(f.venue, 34)}>{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
      </div>
    </div>
  );
}
