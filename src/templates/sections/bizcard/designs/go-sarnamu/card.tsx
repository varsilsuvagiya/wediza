/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A map sheet: name on top, a route that starts at the date and ends at a pin, the address on the pin's label. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  return (
    <div className="srn" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="srn-art" src="/templates/bizcard/go-sarnamu/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="srn-head">
        {(f.logo || f.blessing) && (
          <div className="srn-top">
            {f.logo && <span className="srn-logo"><img src={f.logo} alt="" /></span>}
            {f.blessing && <p className="srn-bless">{f.blessing}</p>}
          </div>
        )}
        <p className="srn-ceremony" style={fit(f.ceremony, 22)}>{f.ceremony}</p>
        {f.name && <p className="srn-name" style={fit(f.name, 15)}>{f.name}</p>}
        {f.category && <p className="srn-what">{f.category}</p>}
        {line && <p className="srn-line">{line}</p>}
      </div>
      {(f.venue || f.address) && (
        <div className="srn-pin">
          {f.venue && <p className="srn-venue">{f.venue}</p>}
          {f.address && <p>{f.address}</p>}
        </div>
      )}
      <div className="srn-foot">
        {!f.date && !f.time && <p className="srn-day srn-soon">{s.nowOpen}</p>}
        {(f.date || f.time) && (
          <div className="srn-when">
            {f.date && <p className="srn-day">{f.date.day} {f.date.month}</p>}
            <p>{f.date && <span>{f.date.weekday}, {f.date.year}</span>}{f.time && <span>{f.time}</span>}</p>
          </div>
        )}
        {people.length > 0 && <div className="srn-people">{people.map(([k, v]) => <p key={k}><b>{k}</b>{v}</p>)}</div>}
      </div>
    </div>
  );
}
