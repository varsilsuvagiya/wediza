/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A gold hansdi laid on velvet holds the jeweller's name; the logo is the tag between its ends. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="hns" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="hns-art" src="/templates/bizcard/go-hansdi/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {(f.blessing || f.logo) && (
        <div className="hns-tag">
          {f.blessing && <p className="hns-bless">{f.blessing}</p>}
          {f.logo && <span className="hns-logo"><img src={f.logo} alt="" /></span>}
        </div>
      )}
      <div className="hns-ring">
        <p className="hns-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</p>
        {f.name && <p className="hns-name" style={fit(f.name, 9)}>{f.name}</p>}
        {f.category && <p className="hns-what">{f.category}</p>}
        {line && <p className="hns-line">{line}</p>}
      </div>
      <div className="hns-below">
        {!f.date && !f.venue && !f.address && people.length === 0 && <p className="hns-big hns-soon">{s.joinUs}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="hns-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="hns-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="hns-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="hns-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
