import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of a name that fit along one side of the fold at full size. */
const ROOM = { en: 7, gu: 4.3, hi: 4.3 };

/** A folded letter: each name runs along one slope of the flap, the two lead down to the palash tucked into the pocket. */
export function KesudoCard({ f, s, locale }: CardDesignProps) {
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const size = fit(longest, ROOM[locale]);
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="ksd" data-full={full || undefined} data-short={longest.length < 5 || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ksd-scene" src="/templates/ecard/ec-kesudo/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="ksd-head">
        <p>{f.hosts ? <><b>{f.hosts}</b><br />{s.inviteLine}</> : <b>{s.youAreInvited}</b>}</p>
        <p className="ksd-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
        {f.message && <p>{f.message}</p>}
      </div>
      <div className="ksd-side ksd-left" style={size}>
        {f.firstParents && <p>{f.firstParents}</p>}
        <h2>{f.first}</h2>
      </div>
      {f.first && f.second && <span className="ksd-and" aria-hidden="true">&amp;</span>}
      <div className="ksd-side ksd-right" style={size}>
        {f.secondParents && <p>{f.secondParents}</p>}
        <h2>{f.second}</h2>
      </div>
      <div className="ksd-facts">
        {f.date && (
          <div>
            <p className="ksd-date" style={fit(f.date.day + f.date.month + f.date.year, 15)}>{f.date.day} {f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="ksd-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
