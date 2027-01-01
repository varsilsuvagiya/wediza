/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A Gujarati shop on its muhurat: name on the painted board, everything else in the light of the open door. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest], [s.hosts, f.owner]].filter(([, v]) => v);
  return (
    <div className="shl" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={people.length > 1 ? "" : undefined}>
      <img className="shl-art" src="/templates/bizcard/go-shubh-labh/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <span className="shl-wish shl-l" lang="gu" aria-hidden="true">શુભ</span>
      <span className="shl-wish shl-r" lang="gu" aria-hidden="true">લાભ</span>
      <div className="shl-board">
        {f.logo && <img className="shl-logo" src={f.logo} alt="" />}
        <div>
          <h1 className="shl-name" style={fit(f.name, f.logo ? 9 : 12)}>{f.name}</h1>
          {f.category && <p className="shl-category">{f.category}</p>}
        </div>
      </div>
      <div className="shl-door">
        <div>
          {f.blessing && <p className="shl-blessing">{f.blessing}</p>}
          <p className="shl-ceremony" style={fit(f.ceremony, 8)}>{f.ceremony}</p>
          {(line || !f.date) && <p className="shl-line">{line || s.joinUs}</p>}
        </div>
        {f.date && (
          <div className="shl-date">
            <b>{f.date.day}</b>
            <p>{f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="shl-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {people.length > 0 && <div className="shl-people">{people.map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}</div>}
        {f.offer && <p className="shl-offer"><i>{s.offer}</i>{f.offer}</p>}
      </div>
    </div>
  );
}
