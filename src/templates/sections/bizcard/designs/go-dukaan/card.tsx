/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A shop under a carved pol house, flat and sunny: name on the signboard, facts on the counter front. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="dkn" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="dkn-art" src="/templates/bizcard/go-dukaan/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <span className="dkn-logo"><img src={f.logo} alt="" /></span>}
      <div className="dkn-sign">
        <p className="dkn-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        {f.name && <p className="dkn-name" style={fit(f.name, 12)}>{f.name}</p>}
        {f.category && <p className="dkn-what">{f.category}</p>}
      </div>
      {f.blessing && <p className="dkn-bless">{f.blessing}</p>}
      <div className="dkn-counter">
        {!f.date && !f.venue && !f.address && people.length === 0 && <p className="dkn-big dkn-soon">{s.joinUs}</p>}
        {line && <p className="dkn-line">{line}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="dkn-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="dkn-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="dkn-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="dkn-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
