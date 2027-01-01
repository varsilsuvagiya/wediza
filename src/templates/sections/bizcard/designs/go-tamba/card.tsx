/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** One copper line draws an open door on an aubergine wall; the invitation stands in the light of the doorway. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="tmb" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="tmb-art" src="/templates/bizcard/go-tamba/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <span className="tmb-logo"><img src={f.logo} alt="" /></span>}
      <div className="tmb-door">
        {f.blessing && <p className="tmb-bless">{f.blessing}</p>}
        <p className="tmb-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
        {f.name && <p className="tmb-name" style={fit(f.name, 8)}>{f.name}</p>}
        {f.category && <p className="tmb-what">{f.category}</p>}
        {line && <p className="tmb-line">{line}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="tmb-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="tmb-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="tmb-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
      </div>
      {people.length > 0 && <div className="tmb-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
    </div>
  );
}
