/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** One tall narrow column beside engraved ears of wheat; the name steps down the page, the rest hangs under it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="ghu" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 2 ? "" : undefined}>
      <img className="ghu-art" src="/templates/bizcard/go-ghau/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ghu-col">
        {f.blessing && <p className="ghu-bless">{f.blessing}</p>}
        {f.logo && <p className="ghu-logo"><img src={f.logo} alt="" /></p>}
        <div>
          <p className="ghu-ceremony">{f.ceremony}</p>
          <h1 className="ghu-name" style={fit(longest(f.name), 7)}>{f.name}</h1>
          {f.category && <p className="ghu-cat">{f.category}</p>}
        </div>
        {line && <p className="ghu-line">{line}</p>}
        {f.date && (
          <div className="ghu-date">
            <p><b>{f.date.day}</b><span>{f.date.month}<br />{f.date.year}</span></p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="ghu-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      </div>
    </div>
  );
}
