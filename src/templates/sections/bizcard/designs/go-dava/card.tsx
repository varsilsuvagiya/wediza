/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** A chemist's chest: every label frame on the drawers carries one part of the invitation. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  const place = f.venue || f.address;
  return (
    <div className="dav" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 1 ? "" : undefined}>
      <img className="dav-art" src="/templates/bizcard/go-dava/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="dav-label dav-a">
        {(f.logo || f.blessing) && <div className="dav-side">{f.logo && <img src={f.logo} alt="" />}{f.blessing && <p>{f.blessing}</p>}</div>}
        <div>
          <p className="dav-ceremony">{f.ceremony}</p>
          <h1 className="dav-name" style={fit(longest(f.name), 8)}>{f.name}</h1>
          {f.category && <p className="dav-cat">{f.category}</p>}
        </div>
      </div>
      <div className="dav-label dav-b">
        {f.date ? <p className="dav-day"><b>{f.date.day}</b><span>{f.date.month}<br />{f.date.year}</span></p> : <p className="dav-say">{s.youAreInvited}</p>}
      </div>
      <div className="dav-label dav-c">
        {f.date ? <div><p className="dav-week">{f.date.weekday}</p>{f.time && <p className="dav-time">{s.onwards(f.time)}</p>}</div> : <p className="dav-say">{s.nowOpen}</p>}
      </div>
      <div className="dav-label dav-d">
        {place && <div>{f.venue && <p className="dav-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {!place && notes.length === 0 && <p className="dav-say">{s.welcome}</p>}
      </div>
      <div className="dav-label dav-e">
        {f.offer && <p><b>{s.offer}:</b> {f.offer}</p>}
        {line && <p>{line}</p>}
        {!f.offer && !line && <p>{s.joinUs}</p>}
      </div>
    </div>
  );
}
