import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit across the card at full name size. */
const ROOM = { en: 8.6, gu: 6.5, hi: 5.7 };

/** A floor painting: the names above and below a conch, the date in the heart of a lotus round, the place under it. */
export function AlponaCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.second.length > f.first.length ? f.second : f.first, ROOM[locale]);
  const d = f.date;
  const monthYear = d ? `${d.month} ${d.year}` : "";
  return (
    <div className="alp">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="alp-floor" src="/templates/ecard/ec-alpona/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="alp-top">
        <p>{f.hosts ? <><b style={fit(f.hosts, 42)}>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
        <p className="alp-ceremony" style={fit(f.ceremony, 26)}>{f.ceremony}</p>
      </div>
      <div className="alp-name alp-first" style={size}>
        <h2>{f.first}</h2>
        {f.firstParents && <p>{f.firstParents}</p>}
      </div>
      <div className="alp-name alp-second" style={size}>
        <h2>{f.second}</h2>
        {f.secondParents && <p>{f.secondParents}</p>}
      </div>
      <div className="alp-heart">
        {d ? <>
          <p style={fit(d.weekday, 12)}>{d.weekday}</p>
          <p className="alp-day">{d.day}</p>
          <p style={fit(monthYear, 15)}>{monthYear}</p>
          {f.time && <p style={fit(f.time, 12)}>{f.time}</p>}
        </> : <p className="alp-day">{f.initials.filter(Boolean).join(" ")}</p>}
      </div>
      <div className="alp-place" data-full={f.venue.length + f.address.length + f.message.length > 190 || undefined}>
        <p className="alp-venue" style={fit(f.venue, 31)}>{f.venue || s.saveTheDate}</p>
        {f.address && <p>{f.address}</p>}
        {f.message && <p className="alp-message">{f.message}</p>}
      </div>
    </div>
  );
}
