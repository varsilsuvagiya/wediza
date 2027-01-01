/* Monsoon Leaf: painted leaves from two corners (scripts/render/ecard/ec-monsoon-leaf.mjs), the words on the clear paper between them. */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

export function MonsoonLeafCard({ f, s, locale }: CardDesignProps) {
  const room = { en: 9, gu: 6, hi: 4.8 }[locale];
  const words = [f.hosts, f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length;
  return (
    <div className={`ml-card${locale === "en" ? "" : " ml-indic"}${words > 330 ? " ml-dense" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ml-art" src="/templates/ecard/ec-monsoon-leaf/card.webp" alt="" width={1200} height={2400} loading="eager" />
      <div className="ml-text">
        <header className="ml-head">
          {f.hosts && <p className="ml-hosts">{f.hosts}</p>}
          <p className="ml-invite">{f.hosts ? s.inviteLine : s.youAreInvited}</p>
          <p className="ml-ceremony" style={size(f.ceremony, locale === "en" ? 20 : 15)}>{f.ceremony}</p>
        </header>
        <div className="ml-couple">
          <p className="ml-name" style={size(f.first, room)}>{f.first}</p>
          {f.firstParents && <p className="ml-parents">{f.firstParents}</p>}
          {f.first && f.second && <p className="ml-and" aria-hidden="true"><i /><b>&amp;</b><i /></p>}
          <p className="ml-name" style={size(f.second, room)}>{f.second}</p>
          {f.secondParents && <p className="ml-parents">{f.secondParents}</p>}
        </div>
        {f.message && <p className="ml-message">{f.message}</p>}
        {f.date && (
          <div className="ml-date">
            <p>{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
            <p className="ml-day">{f.date.day}</p>
            <p>{f.date.month}<br />{f.date.year}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div className="ml-place">
            {f.venue && <p className="ml-venue">{f.venue}</p>}
            {f.address && <p className="ml-address">{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
