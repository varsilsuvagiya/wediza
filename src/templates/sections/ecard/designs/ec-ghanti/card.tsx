import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit across a bell at full name size. */
const ROOM = { en: 7, gu: 5.1, hi: 4.7 };

/** Brass bells on a beam: two carry the couple, three carry weekday, date and time. The place stands on the plaster below. */
export function GhantiCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.second.length > f.first.length ? f.second : f.first, ROOM[locale]);
  const d = f.date;
  const monthYear = d ? (f.time ? `${d.month} ${d.year}` : d.month) : "";
  return (
    <div className="ghn">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ghn-scene" src="/templates/ecard/ec-ghanti/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <p className="ghn-hosts">{f.hosts ? <><b style={fit(f.hosts, 40)}>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
      <p className="ghn-beam" style={fit(f.ceremony, 26)}>{f.ceremony}</p>
      <div className="ghn-bell ghn-a" style={size}>
        <h2>{f.first}</h2>
        {f.firstParents && <p>{f.firstParents}</p>}
      </div>
      <div className="ghn-bell ghn-b" style={size}>
        <h2>{f.second}</h2>
        {f.secondParents && <p>{f.secondParents}</p>}
      </div>
      {d && <>
        <p className="ghn-small ghn-c" style={fit(d.weekday, 7)}>{d.weekday}</p>
        <p className="ghn-small ghn-d"><strong>{d.day}</strong><span style={fit(monthYear, 14)}>{monthYear}</span></p>
        <p className="ghn-small ghn-e" style={fit(f.time || d.year, 8)}>{f.time || d.year}</p>
      </>}
      <div className="ghn-place" data-full={f.venue.length + f.address.length + f.message.length > 190 || undefined}>
        <p className="ghn-venue" style={fit(f.venue, 29)}>{f.venue || s.saveTheDate}</p>
        {f.address && <p>{f.address}</p>}
        {f.message && <p className="ghn-message">{f.message}</p>}
      </div>
    </div>
  );
}
