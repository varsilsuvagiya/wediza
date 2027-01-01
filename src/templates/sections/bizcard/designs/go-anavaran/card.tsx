/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** An unveiling: the silk has just left the stone, and the name is cut into it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const guests = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest]].filter(([, v]) => v);
  return (
    <div className="anv" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={guests.length ? "" : undefined}>
      <img className="anv-art" src="/templates/bizcard/go-anavaran/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="anv-top">
        {f.logo && <img className="anv-logo" src={f.logo} alt="" />}
        {f.blessing && <p className="anv-blessing">{f.blessing}</p>}
        <p className="anv-ceremony" style={fit(f.ceremony, 11)}>{f.ceremony}</p>
        {(line || !f.date) && <p className="anv-line">{line || s.joinUs}</p>}
      </div>
      {(guests.length > 0 || f.owner) && (
        <div className="anv-side">{[...guests, ...(f.owner ? [[s.hosts, f.owner]] : [])].map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}</div>
      )}
      <div className="anv-stone">
        <h1 className="anv-name" style={fit(f.name, 12)}>{f.name}</h1>
        {f.category && <p className="anv-category">{f.category}</p>}
        {(f.date || f.venue || f.address) && (
          <div className="anv-facts">
            {f.date && <div><p className="anv-date">{f.date.day} {f.date.month}</p><p>{f.date.year}, {f.date.weekday}</p>{f.time && <p>{f.time}</p>}</div>}
            {(f.venue || f.address) && <div>{f.venue && <p className="anv-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
          </div>
        )}
        {f.offer && <p className="anv-offer">{s.offer}: {f.offer}</p>}
      </div>
    </div>
  );
}
