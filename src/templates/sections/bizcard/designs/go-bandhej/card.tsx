/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** A bandhani saree drawn to both sides; everything is read on the wall in the opening. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="bnd" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 1 ? "" : undefined}>
      <img className="bnd-art" src="/templates/bizcard/go-bandhej/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="bnd-text">
        {f.blessing && <p className="bnd-bless">{f.blessing}</p>}
        {f.logo && <img className="bnd-logo" src={f.logo} alt="" />}
        <p className="bnd-ceremony">{f.ceremony}</p>
        <div>
          <h1 className="bnd-name" style={fit(longest(f.name), 7)}>{f.name}</h1>
          {f.category && <p className="bnd-cat">{f.category}</p>}
        </div>
        {line && <p className="bnd-line">{line}</p>}
        {f.date && (
          <div className="bnd-date">
            <p className="bnd-day">{f.date.day} {f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(" · ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="bnd-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {f.owner && <p><i>{s.hosts}</i><br />{f.owner}</p>}
      </div>
    </div>
  );
}
