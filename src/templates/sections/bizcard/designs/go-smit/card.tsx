/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A clean mint wall and one glazed white line that smiles. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.offer, f.offer], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  return (
    <div className="smt" lang={locale} data-long={f.name.length > 30 ? "" : undefined} data-rich={people.length > 2 ? "" : undefined}>
      <img className="smt-art" src="/templates/bizcard/go-smit/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="smt-top">
        {f.blessing && <p className="smt-bless">{f.blessing}</p>}
        {f.logo && <span className="smt-logo"><img src={f.logo} alt="" /></span>}
        <p className="smt-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        {f.name && <p className="smt-name" style={fit(f.name, 10)}>{f.name}</p>}
        {f.category && <p className="smt-what">{f.category}</p>}
        {line && <p className="smt-line">{line}</p>}
      </div>
      <div className="smt-foot">
        {!f.date && !f.venue && !f.address && people.length === 0 && <p className="smt-big smt-soon">{s.joinUs}</p>}
        {(f.date || f.time || f.venue || f.address) && (
          <div className="smt-facts">
            {(f.date || f.time) && (
              <div>
                {f.date && <p className="smt-big">{f.date.day} {f.date.month}</p>}
                <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="smt-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {people.length > 0 && <div className="smt-people">{people.map(([k, v]) => <p key={k}><b>{k}</b> <span>{v}</span></p>)}</div>}
      </div>
    </div>
  );
}
