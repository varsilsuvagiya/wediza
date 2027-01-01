/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** A wall of cloth with one big woven label sewn on it, set like a garment label: ranged left, ruled, a size-tab for the date. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="thn" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 1 ? "" : undefined}>
      <img className="thn-art" src="/templates/bizcard/go-thaan/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <p className="thn-tag"><img src={f.logo} alt="" /></p>}
      <div className="thn-label">
        {f.blessing && <p className="thn-bless">{f.blessing}</p>}
        <div>
          <p className="thn-ceremony">{f.ceremony}</p>
          <h1 className="thn-name" style={fit(longest(f.name), 8)}>{f.name}</h1>
          {f.category && <p className="thn-cat">{f.category}</p>}
        </div>
        {line && <p className="thn-line">{line}</p>}
        {f.date && (
          <div className="thn-date">
            <b>{f.date.day}</b>
            <p>{f.date.month} {f.date.year}<br />{f.date.weekday}{f.time && `, ${f.time}`}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="thn-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      </div>
      {f.offer && <p className="thn-offer"><i>{s.offer}</i>{f.offer}</p>}
    </div>
  );
}
