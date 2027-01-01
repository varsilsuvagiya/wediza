/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A brass mirror on a salon dressing table: the name looks back from the glass, the facts are on the drawer. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="ano" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="ano-art" src="/templates/bizcard/go-aaino/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ano-glass">
        {f.blessing && <p className="ano-bless">{f.blessing}</p>}
        {f.logo && <span className="ano-logo"><img src={f.logo} alt="" /></span>}
        <p className="ano-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</p>
        {f.name && <p className="ano-name" style={fit(f.name, 9)}>{f.name}</p>}
        {f.category && <p className="ano-what">{f.category}</p>}
        {line && <p className="ano-line">{line}</p>}
      </div>
      <div className="ano-drawer">
        {!f.date && !f.venue && !f.address && people.length === 0 && <p className="ano-big ano-soon">{s.joinUs}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="ano-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="ano-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="ano-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="ano-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
