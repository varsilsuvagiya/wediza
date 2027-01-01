/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** An opened box of sweets: the words are printed on the inside of the lid, the slip among the sweets names the guests and the sticker tells the offer. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="mth" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length + (f.logo ? 1 : 0) > 1 ? "" : undefined}>
      <img className="mth-art" src="/templates/bizcard/go-mithai/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="mth-lid">
        {f.blessing && <p className="mth-bless">{f.blessing}</p>}
        {f.logo && <img className="mth-logo" src={f.logo} alt="" />}
        <div>
          <p className="mth-ceremony">{f.ceremony}</p>
          <h1 className="mth-name" style={fit(longest(f.name), 8)}>{f.name}</h1>
          {f.category && <p className="mth-cat">{f.category}</p>}
        </div>
        {line && <p className="mth-line">{line}</p>}
        {f.date && (
          <div className="mth-date">
            <p>{f.date.weekday}<br />{f.time}</p>
            <b>{f.date.day}</b>
            <p>{f.date.month}<br />{f.date.year}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="mth-venue">{f.venue}</p>}
            {f.address && <p className="mth-small">{f.address}</p>}
          </div>
        )}
        {f.owner && <p className="mth-small"><i>{s.hosts}</i> {f.owner}</p>}
      </div>
      {notes.length > 0 && <dl className="mth-slip">{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {f.offer && <p className="mth-offer"><i>{s.offer}</i>{f.offer}</p>}
    </div>
  );
}
