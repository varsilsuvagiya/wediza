/* Gulmohar: flowering branches at two corners, a gold ring hung from a twig (scripts/render/ecard/ec-gulmohar.py). The words cross the card from left to right. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

export function GulmoharCard({ f, s, locale }: CardDesignProps) {
  const room = { en: 8.2, gu: 6, hi: 5.2 }[locale];
  const words = [f.hosts, f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length;
  return (
    <div className={`gm-card${locale === "en" ? "" : " gm-indic"}${words > 300 ? " gm-dense" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="gm-art" src="/templates/ecard/ec-gulmohar/card.webp" alt="" width={1200} height={2400} loading="eager" />
      <p className="gm-mono" aria-hidden="true"><span>{f.initials[0]}</span><span>{f.initials[1]}</span></p>
      <div className="gm-text">
        <header>
          <p className="gm-hosts">{f.hosts && <>{f.hosts}<br /></>}{f.hosts ? s.inviteLine : s.youAreInvited}</p>
          <p className="gm-ceremony" style={fit(f.ceremony, 22)}>{f.ceremony}</p>
        </header>
        <div className="gm-one">
          <p className="gm-name" style={fit(f.first, room)}>{f.first}</p>
          {f.firstParents && <p>{f.firstParents}</p>}
        </div>
        {f.second && (
          <div className="gm-two">
            <p className="gm-name" style={fit(f.first ? `&${f.second}` : f.second, room)}>{f.first && <i>&amp;</i>}{f.second}</p>
            {f.secondParents && <p>{f.secondParents}</p>}
          </div>
        )}
        {f.message && <p className="gm-message">{f.message}</p>}
        {f.date && (
          <div className="gm-date">
            <p>{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
            <p className="gm-day">{f.date.day}</p>
            <p>{f.date.month}<br />{f.date.year}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div className="gm-place">
            {f.venue && <p className="gm-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
