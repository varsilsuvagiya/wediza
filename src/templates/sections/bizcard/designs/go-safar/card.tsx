/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A lit station at dusk: the name on the canopy front, the details on a highway sign beside the road. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  const sign = f.date || f.venue || f.address || notes.length > 0;
  return (
    <div className="sfr" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 2 ? "" : undefined}>
      <img className="sfr-art" src="/templates/bizcard/go-safar/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="sfr-sky">
        <div>
          {f.blessing && <p className="sfr-bless">{f.blessing}</p>}
          <p className="sfr-ceremony">{f.ceremony}</p>
          {line && <p>{line}</p>}
        </div>
        {f.logo && <p className="sfr-logo"><img src={f.logo} alt="" /></p>}
      </div>
      <div className="sfr-front">
        <h1 style={fit(f.name, 16)}>{f.name}</h1>
        {f.category && <p>{f.category}</p>}
      </div>
      <div className="sfr-sign">
        {f.date && (
          <div className="sfr-date">
            <b>{f.date.day}</b>
            <p><strong>{f.date.month} {f.date.year}</strong><br />{[f.date.weekday, f.time].filter(Boolean).join(" · ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div className="sfr-place">
            <svg viewBox="0 0 24 32" aria-hidden><path d="M12 1 23 13h-7v18H8V13H1z" /></svg>
            <div>{f.venue && <p className="sfr-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>
          </div>
        )}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {!sign && <p className="sfr-say">{s.joinUs}</p>}
      </div>
    </div>
  );
}
