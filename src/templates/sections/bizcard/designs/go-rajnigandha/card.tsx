/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Tuberose stems rise along the edge of a botanical plate; the invitation is its quiet column of type. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="rjn" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="rjn-art" src="/templates/bizcard/go-rajnigandha/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="rjn-text">
        {f.blessing && <p className="rjn-bless">{f.blessing}</p>}
        {f.logo && <span className="rjn-logo"><img src={f.logo} alt="" /></span>}
        <p className="rjn-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
        {f.name && <p className="rjn-name" style={fit(f.name, 7)}>{f.name}</p>}
        {f.category && <p className="rjn-what">{f.category}</p>}
        {line && <p className="rjn-line">{line}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="rjn-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="rjn-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="rjn-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="rjn-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
