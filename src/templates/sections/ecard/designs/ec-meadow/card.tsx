/* Meadow: a field whose tallest stems close into a wreath (scripts/render/ecard/ec-meadow.mjs). Names in the wreath, the facts between the stems. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

export function MeadowCard({ f, s, locale }: CardDesignProps) {
  const room = { en: 7, gu: 5.4, hi: 4.6 }[locale];
  const long = Math.max(f.first.length, f.second.length) > room + 2;
  const words = [f.hosts, f.message, f.venue, f.address].join("").length;
  return (
    <div className={`mw-card${locale === "en" ? "" : " mw-indic"}${words > 210 ? " mw-dense" : ""}${long ? " mw-long" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mw-art" src="/templates/ecard/ec-meadow/card.webp" alt="" width={1200} height={2400} loading="eager" />
      <div className="mw-ring">
        <div className="mw-one">
          <p className="mw-name" style={fit(f.first, room)}>{f.first}</p>
          {f.firstParents && <p className="mw-parents">{f.firstParents}</p>}
        </div>
        {f.first && f.second && <p className="mw-and" aria-hidden="true">&amp;</p>}
        <div className="mw-two">
          <p className="mw-name" style={fit(f.second, room)}>{f.second}</p>
          {f.secondParents && <p className="mw-parents">{f.secondParents}</p>}
        </div>
      </div>
      <div className="mw-facts">
        <div>
          <p className="mw-hosts">{f.hosts && <b>{f.hosts}</b>} {f.hosts ? s.inviteLine : s.youAreInvited}</p>
          <p className="mw-ceremony" style={fit(f.ceremony, locale === "en" ? 17 : 13)}>{f.ceremony}</p>
        </div>
        {f.date && (
          <p className="mw-date">
            <strong>{f.date.day} {f.date.month} {f.date.year}</strong>
            <span>{f.date.weekday}{f.time && `, ${f.time}`}</span>
          </p>
        )}
        {(f.venue || f.address) && (
          <p className="mw-place">{f.venue && <strong>{f.venue}</strong>}{f.address && <span>{f.address}</span>}</p>
        )}
        {f.message && <p className="mw-message">{f.message}</p>}
      </div>
    </div>
  );
}
