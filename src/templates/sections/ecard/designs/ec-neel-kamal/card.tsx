/* Neel Kamal: names in the mist above the water line, lilies on it (scripts/render/ecard/ec-neel-kamal.mjs), the facts in the dark water below. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

export function NeelKamalCard({ f, s, locale }: CardDesignProps) {
  const en = locale === "en";
  const room = { en: 9.6, gu: 6.6, hi: 5.6 }[locale];
  const dense = [f.message, f.venue, f.address].join("").length > 190;
  return (
    <div className={`nk-card${en ? "" : " nk-indic"}${dense ? " nk-dense" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="nk-art" src="/templates/ecard/ec-neel-kamal/card.webp" alt="" width={1200} height={2400} loading="eager" />
      <div className="nk-air">
        <p className="nk-invite">{f.hosts && <b>{f.hosts}</b>} {f.hosts ? s.inviteLine : s.youAreInvited}</p>
        <p className="nk-ceremony" style={fit(f.ceremony, en ? 24 : 18)}>{f.ceremony}</p>
        <div className="nk-couple">
          <p className="nk-name" style={fit(f.first, room)}>{f.first}</p>
          {f.firstParents && <p className="nk-parents">{f.firstParents}</p>}
          <p className="nk-name nk-second" style={fit(f.second, room)}>{f.first && f.second && <i aria-hidden="true">&amp;</i>}{f.second}</p>
          {f.secondParents && <p className="nk-parents">{f.secondParents}</p>}
        </div>
      </div>
      <div className="nk-water">
        {f.date && (
          <div className="nk-date">
            <p className="nk-day">{f.date.day}</p>
            <p className="nk-month">{f.date.month} {f.date.year}</p>
            <p>{f.date.weekday}</p>
            {f.time && <p>{f.time}</p>}
          </div>
        )}
        {(f.venue || f.address) && (
          <div className="nk-place">
            {f.venue && <p className="nk-venue">{f.venue}</p>}
            {f.address && <p className="nk-address">{f.address}</p>}
          </div>
        )}
        {f.message && <p className="nk-message">{f.message}</p>}
      </div>
    </div>
  );
}
