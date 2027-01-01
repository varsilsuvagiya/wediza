import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit on an address line at full size. */
const ROOM = { en: 8.5, gu: 4.9, hi: 4.9 };

/** A letter on mint paper: the date is the postmark, the couple is written on the address lines beside a tulsi plant. */
export function TulsiCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.second.length > f.first.length ? f.second : f.first, ROOM[locale]);
  const d = f.date;
  return (
    <div className="tls">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tls-paper" src="/templates/ecard/ec-tulsi/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {d && (
        <div className="tls-mark">
          <p style={fit(d.weekday, 10)}>{d.weekday}</p>
          <strong>{d.day}</strong>
          <p style={fit(`${d.month} ${d.year}`, 14)}>{d.month} {d.year}</p>
          {f.time && <p className="tls-time">{f.time}</p>}
        </div>
      )}
      <div className="tls-letter" data-full={f.venue.length + f.address.length + f.message.length > 190 || undefined}>
        <div>
          <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
          <p className="tls-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</p>
        </div>
        <div className="tls-names" style={size}>
          <h2>{f.first}</h2>
          {f.firstParents && <p>{f.firstParents}</p>}
          <h2><span aria-hidden>&amp;</span>{f.second}</h2>
          {f.secondParents && <p>{f.secondParents}</p>}
        </div>
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="tls-venue" style={fit(f.venue, 30)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="tls-message">{f.message}</p>}
      </div>
    </div>
  );
}
