/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** One line of current: out of the charger, across the floor, up past date, time and place, and away under the name. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const stops = [
    f.date && { k: "date", big: `${f.date.day} ${f.date.month}`, small: `${f.date.year}, ${f.date.weekday}` },
    f.time && { k: "time", big: f.time, small: "" },
    (f.venue || f.address) && { k: "place", big: f.venue || f.address, small: f.venue ? f.address : "" },
    f.inauguration && { k: "cut", label: s.inauguratedBy, small: f.inauguration },
    f.chiefGuest && { k: "guest", label: s.chiefGuest, small: f.chiefGuest },
    f.owner && { k: "host", label: s.hosts, small: f.owner },
  ].filter((x) => !!x);
  return (
    <div className="vjl" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={stops.length > 4 ? "" : undefined}>
      <img className="vjl-art" src="/templates/bizcard/go-vijli/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="vjl-head">
        {f.blessing && <p className="vjl-blessing">{f.blessing}</p>}
        <p className="vjl-ceremony">{f.ceremony}</p>
        <h1 className="vjl-name" style={fit(f.name, 11)}>{f.name}</h1>
      </div>
      {f.logo && <img className="vjl-logo" src={f.logo} alt="" />}
      <div className="vjl-about">
        {f.category && <p className="vjl-category">{f.category}</p>}
        {(line || !f.date) && <p>{line || s.joinUs}</p>}
      </div>
      {stops.length > 0 && (
        <ul className="vjl-stops">
          {stops.map((x) => (
            <li key={x.k}>
              {"label" in x && <i>{x.label}</i>}
              {"big" in x && <p className="vjl-big">{x.big}</p>}
              {x.small && <p>{x.small}</p>}
            </li>
          ))}
        </ul>
      )}
      {f.offer && <p className="vjl-offer"><i>{s.offer}</i> {f.offer}</p>}
    </div>
  );
}
