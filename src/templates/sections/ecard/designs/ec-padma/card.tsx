/* Padma: a lotus of folded silk (scripts/render/ecard/ec-padma.py). Its centre petal carries the invitation: the date in the tip,
   the names where the petal is widest. Place and message stand on either side of the stalk. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

export function PadmaCard({ f, s, locale }: CardDesignProps) {
  const en = locale === "en";
  const room = { en: 7.4, gu: 5.1, hi: 4.6 }[locale];
  const dense = [f.firstParents, f.secondParents, f.hosts].join("").length > 120;
  const tight = [f.message, f.venue, f.address].join("").length > 190;
  const place = f.venue || f.address;
  return (
    <div className={`pd-card${en ? "" : " pd-indic"}${dense ? " pd-dense" : ""}${tight ? " pd-tight" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pd-art" src="/templates/ecard/ec-padma/card.webp" alt="" width={1080} height={2160} loading="eager" />
      <div className="pd-petal">
        {f.date && (
          <div className="pd-date">
            <p className="pd-day">{f.date.day}</p>
            <p className="pd-month">{f.date.month} {f.date.year}</p>
            <p className="pd-when">{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        <div className="pd-couple">
          <p className="pd-name" style={fit(f.first, room)}>{f.first}</p>
          {f.firstParents && <p className="pd-parents">{f.firstParents}</p>}
          {f.first && f.second && <p className="pd-and" aria-hidden="true">&amp;</p>}
          <p className="pd-name" style={fit(f.second, room)}>{f.second}</p>
          {f.secondParents && <p className="pd-parents">{f.secondParents}</p>}
        </div>
        <div className="pd-call">
          <p className="pd-invite">{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
          <p className="pd-ceremony" style={fit(f.ceremony, en ? 20 : 15)}>{f.ceremony}</p>
        </div>
      </div>
      <div className={`pd-foot${place && f.message ? "" : " pd-one"}`}>
        {place && (
          <div className="pd-place">
            {f.venue && <p className="pd-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="pd-message">{f.message}</p>}
      </div>
    </div>
  );
}
