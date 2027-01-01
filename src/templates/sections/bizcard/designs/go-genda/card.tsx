/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A garland in place of a ribbon. The one who cuts it is named on the step, beside the thali with the scissors. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const guests = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest]].filter(([, v]) => v);
  const step = guests.length ? guests : f.owner ? [[s.hosts, f.owner]] : [];
  return (
    <div className="gnd" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={guests.length ? "" : undefined}>
      <img className="gnd-art" src="/templates/bizcard/go-genda/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="gnd-panel">
        {(f.logo || f.blessing) && <div className="gnd-top">{f.logo && <img className="gnd-logo" src={f.logo} alt="" />}{f.blessing && <p>{f.blessing}</p>}</div>}
        <p className="gnd-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
        <h1 className="gnd-name" style={fit(f.name, 9)}>{f.name}</h1>
        {f.category && <p className="gnd-category">{f.category}</p>}
        {(line || !f.date) && <p className="gnd-line">{line || s.joinUs}</p>}
        {guests.length > 0 && f.owner && <p className="gnd-owner">{s.hosts}, {f.owner}</p>}
      </div>
      {f.offer && <p className="gnd-offer"><i>{s.offer}</i> {f.offer}</p>}
      <div className="gnd-low">
        {!f.date && !f.venue && !f.address && <p className="gnd-welcome">{s.welcome}</p>}
        {f.date && <div><p className="gnd-big">{f.date.day} {f.date.month}</p><p>{f.date.year}, {f.date.weekday}</p>{f.time && <p>{f.time}</p>}</div>}
        {(f.venue || f.address) && <div>{f.venue && <p className="gnd-big">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
      </div>
      {step.length > 0 && <div className="gnd-step">{step.map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}</div>}
    </div>
  );
}
