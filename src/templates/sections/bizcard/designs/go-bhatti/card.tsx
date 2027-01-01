/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A brick oven at dawn: the sign is painted on the bricks over the fire, the facts are on the baker's table below. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="bht" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="bht-art" src="/templates/bizcard/go-bhatti/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="bht-wall">
        {f.blessing && <p className="bht-bless">{f.blessing}</p>}
        {f.logo && <span className="bht-logo"><img src={f.logo} alt="" /></span>}
        <p className="bht-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</p>
        {f.name && <p className="bht-name" style={fit(f.name, 9)}>{f.name}</p>}
        {f.category && <p className="bht-what">{f.category}</p>}
        {line && <p className="bht-line">{line}</p>}
      </div>
      <div className="bht-board">
        {!f.date && !f.venue && !f.address && people.length === 0 && <p className="bht-big bht-soon">{s.joinUs}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="bht-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="bht-big">{f.date.day} {f.date.month}</p>}
                {f.date && <p>{f.date.weekday}, {f.date.year}</p>}
                {f.time && <p>{f.time}</p>}
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="bht-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="bht-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
