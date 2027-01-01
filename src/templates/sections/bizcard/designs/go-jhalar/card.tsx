/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A lane of bulbs at dusk: the name hangs in the sky, the date is in the lit window at the end, the address lies on the wet paving. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest], [s.hosts, f.owner]].filter(([, v]) => v);
  const longest = f.name.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <div className="jhl" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={people.length > 1 ? "" : undefined}>
      <img className="jhl-art" src="/templates/bizcard/go-jhalar/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="jhl-sky">
        {(f.logo || f.blessing) && <div className="jhl-top">{f.logo && <img className="jhl-logo" src={f.logo} alt="" />}{f.blessing && <p>{f.blessing}</p>}</div>}
        <p className="jhl-ceremony">{f.ceremony}</p>
        <h1 className="jhl-name" style={fit(longest, 7)}>{f.name}</h1>
        {f.category && <p className="jhl-category">{f.category}</p>}
      </div>
      <div className="jhl-window">
        {f.date ? (
          <>
            <p className="jhl-week">{f.date.weekday}</p>
            <p className="jhl-day"><b>{f.date.day}</b><span>{f.date.month}<br />{f.date.year}</span></p>
            {f.time && <p className="jhl-time">{f.time}</p>}
          </>
        ) : <p className="jhl-open">{s.nowOpen}</p>}
      </div>
      <div className="jhl-lane">
        {f.venue && <p className="jhl-venue">{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
        {f.offer && <p className="jhl-offer">{s.offer}: {f.offer}</p>}
        {people.length > 0 && <div className="jhl-people">{people.map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}</div>}
        {line && <p className="jhl-line">{line}</p>}
      </div>
    </div>
  );
}
