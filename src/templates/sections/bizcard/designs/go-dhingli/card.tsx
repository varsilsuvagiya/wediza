/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** Paper clothes on a cutting mat: the big kurta is the invitation, the date is its patch pocket. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  // One note stays on the kurta; more of them, with the offer, go on their own cut-out.
  const full = notes.length > 1;
  if (full && f.offer) notes.push([s.offer, f.offer]);
  const list = notes.map(([k, v]) => <div key={k}><dt>{k}</dt> <dd>{v}</dd></div>);
  const line = f.tagline || f.message;
  return (
    <div className="dgl" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={full ? "" : undefined}>
      <img className="dgl-art" src="/templates/bizcard/go-dhingli/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <p className="dgl-logo"><img src={f.logo} alt="" /></p>}
      {f.blessing && <p className="dgl-bless">{f.blessing}</p>}
      <div className="dgl-kurta">
        <div>
          <p className="dgl-ceremony">{f.ceremony}</p>
          <h1 className="dgl-name" style={fit(longest(f.name), 7)}>{f.name}</h1>
          {f.category && <p className="dgl-cat">{f.category}</p>}
        </div>
        {line && <p>{line}</p>}
        {f.date && (
          <div className="dgl-pocket">
            <b>{f.date.day}</b>
            <p>{f.date.month} {f.date.year}<br />{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="dgl-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {!full && notes.length > 0 && <dl>{list}</dl>}
      </div>
      {full && <dl className="dgl-note">{list}</dl>}
      {!full && f.offer && <p className="dgl-offer"><i>{s.offer}</i>{f.offer}</p>}
    </div>
  );
}
