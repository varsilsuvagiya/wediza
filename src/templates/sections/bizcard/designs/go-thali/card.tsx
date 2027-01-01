/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A wide brass thali with katoris round its rim: everything is served on the plate, the offer as a slip of paper. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="thl" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={f.logo || f.offer || people.length > 1 ? "" : undefined}>
      <img className="thl-art" src="/templates/bizcard/go-thali/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="thl-plate">
        {f.blessing && <p className="thl-bless">{f.blessing}</p>}
        {f.logo && <span className="thl-logo"><img src={f.logo} alt="" /></span>}
        <p className="thl-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
        <div>
          {f.name && <p className="thl-name" style={fit(f.name, 11)}>{f.name}</p>}
          {f.category && <p className="thl-what">{f.category}</p>}
        </div>
        {line && <p className="thl-line">{line}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="thl-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="thl-date">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="thl-venue">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="thl-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> {v}</p>)}</div>}
        {f.offer && <p className="thl-offer"><b>{s.offer}</b> {f.offer}</p>}
      </div>
    </div>
  );
}
