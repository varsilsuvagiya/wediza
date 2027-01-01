/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";
const ART = "/templates/bizcard/go-nankhatai/scene.webp";

/** Biscuits laid out in a grid on brown paper; the places left empty are stamped with the details. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="nkt" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 1 ? "" : undefined}>
      <img className="nkt-art" src={ART} width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <p className="nkt-tag"><img src={f.logo} alt="" /></p>}
      <div className="nkt-name">
        <p>{f.ceremony}</p>
        <h1 style={fit(longest(f.name), 8)}>{f.name}</h1>
        {f.category && <p>{f.category}</p>}
      </div>
      {f.date ? (
        <div className="nkt-when">
          <div>
            {f.blessing && <p className="nkt-bless">{f.blessing}</p>}
            <p><b>{f.date.weekday}</b></p>
            {f.time && <p>{s.onwards(f.time)}</p>}
          </div>
          <div className="nkt-round"><span>{f.date.month}</span><b>{f.date.day}</b><span>{f.date.year}</span></div>
        </div>
      ) : <><div className="nkt-tray nkt-tray-a" aria-hidden /><div className="nkt-tray nkt-tray-c" aria-hidden /></>}
      {f.venue || f.address || line || notes.length > 0 ? (
        <div className="nkt-foot">
          <div>
            {f.venue && <p className="nkt-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
            {line && <p className="nkt-line">{line}</p>}
          </div>
          {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </div>
      ) : <div className="nkt-tray" aria-hidden />}
      {f.offer && <p className="nkt-offer"><i>{s.offer}</i>{f.offer}</p>}
    </div>
  );
}
