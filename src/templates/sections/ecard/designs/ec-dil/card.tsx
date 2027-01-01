/* Dil: a heart cut from a folded magenta sheet. Through the cut you see the couple (or, without a photo, more paper and
   their initials); the piece that was cut out lies below and carries the date. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit on one line at full size, per script. */
const ROOM = { en: 9.6, gu: 8.4, hi: 8.4 };

export function DilCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.first.length > f.second.length + 2 ? f.first : `& ${f.second}`, ROOM[locale]); // both names keep one size
  const full = f.firstParents.length + f.secondParents.length + f.message.length + f.venue.length + f.address.length > 260;
  return (
    <div className="dl" data-full={full || undefined}>
      {f.photos[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="dl-photo" src={f.photos[0]} alt="" width={660} height={620} loading="eager" />
      ) : (
        <div className="dl-nest" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/templates/ecard/ec-dil/nest.webp" alt="" width={821} height={821} loading="eager" />
          <span>{f.initials[0]}</span>
          <span>{f.initials[1]}</span>
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="dl-scene" src="/templates/ecard/ec-dil/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="dl-top">
        <p>{f.hosts ? `${f.hosts} ${s.inviteLine}` : s.youAreInvited}</p>
        <p className="dl-ceremony" style={fit(f.ceremony, 24)}>{f.ceremony}</p>
      </div>
      <div className="dl-couple" style={size}>
        <h2>{f.first}</h2>
        {f.firstParents && <p>{f.firstParents}</p>}
        <h2><i>&amp;</i> {f.second}</h2>
        {f.secondParents && <p>{f.secondParents}</p>}
        {f.message && <p className="dl-message">{f.message}</p>}
      </div>
      {f.date && (
        <div className="dl-date">
          <strong>{f.date.day}</strong>
          <span>{f.date.month}</span>
          <span>{f.date.year}</span>
        </div>
      )}
      <div className="dl-facts">
        {f.date && <p className="dl-when">{f.date.weekday}{f.time && <>, {f.time}</>}</p>}
        {f.venue && <p className="dl-venue" style={fit(f.venue, 15)}>{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
      </div>
    </div>
  );
}
