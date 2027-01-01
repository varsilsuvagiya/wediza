/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Pattern paper and navy wool meet at the cut: the name is drafted on the paper, the facts are chalked on the cloth. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="ktr" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="ktr-art" src="/templates/bizcard/go-kaatar/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ktr-paper">
        {f.blessing && <p className="ktr-bless">{f.blessing}</p>}
        {f.logo && <span className="ktr-logo"><img src={f.logo} alt="" /></span>}
        <p className="ktr-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        {f.name && <p className="ktr-name" style={fit(f.name, 11)}>{f.name}</p>}
        {f.category && <p className="ktr-what">{f.category}</p>}
        {line && <p className="ktr-line">{line}</p>}
      </div>
      <div className="ktr-wool">
        {!f.date && !f.venue && !f.address && people.length === 0 && <p className="ktr-big ktr-soon">{s.joinUs}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="ktr-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="ktr-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="ktr-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="ktr-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
