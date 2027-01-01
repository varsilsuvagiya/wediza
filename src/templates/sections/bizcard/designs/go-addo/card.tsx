/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A chai counter in one line weight under one lit lamp; the facts hang on the wall, the people are on the counter front. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  return (
    <div className="ado" lang={locale} data-long={f.name.length > 30 ? "" : undefined}>
      <img className="ado-art" src="/templates/bizcard/go-addo/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ado-wall">
        {f.blessing && <p className="ado-bless">{f.blessing}</p>}
        {f.logo && <img className="ado-logo" src={f.logo} alt="" />}
        <p className="ado-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
        {f.name && <p className="ado-name" style={fit(f.name, 9)}>{f.name}</p>}
        {f.category && <p className="ado-what">{f.category}</p>}
        {line && <p className="ado-line">{line}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="ado-facts">
            {(f.date || f.time) && <p><b>{[f.date && `${f.date.day} ${f.date.month}`, f.time].filter(Boolean).join(", ")}</b>{f.date && ` ${f.date.weekday}`}</p>}
            {(f.venue || f.address) && <p>{f.venue && <b>{f.venue}</b>} {f.address}</p>}
          </div>
        )}
      </div>
      {people.length === 0 && <div className="ado-front" data-n="1"><p>{s.joinUs}</p></div>}
      {people.length > 0 && <div className="ado-front" data-n={people.length}>{people.map(([k, v]) => <p key={k}><b>{k}</b>{v}</p>)}</div>}
    </div>
  );
}
