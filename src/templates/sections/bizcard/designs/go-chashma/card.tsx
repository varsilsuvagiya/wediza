/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** Spectacles bring a blurred night street into focus: the occasion in one lens, the day in the other, the rest reads down like a sight chart. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="csm" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 2 ? "" : undefined}>
      <img className="csm-art" src="/templates/bizcard/go-chashma/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <span className="csm-logo"><img src={f.logo} alt="" /></span>}
      {f.blessing && <p className="csm-bless">{f.blessing}</p>}
      <p className="csm-lens csm-left">{f.ceremony}</p>
      {f.date ? (
        <div className="csm-lens csm-right">
          <b>{f.date.day}</b>
          <p className="csm-month">{f.date.month} {f.date.year}</p>
          <p>{f.date.weekday}</p>
          {f.time && <p>{f.time}</p>}
        </div>
      ) : (
        <p className="csm-lens csm-right csm-open">{s.youAreInvited}</p>
      )}
      <div className="csm-text">
        <div>
          <h1 className="csm-name" style={fit(longest(f.name), 8)}>{f.name}</h1>
          {f.category && <p className="csm-cat">{f.category}</p>}
          {line && <p className="csm-line">{line}</p>}
        </div>
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="csm-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      </div>
    </div>
  );
}
