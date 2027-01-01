/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** Words printed on the floor cloth itself: the text box lies on the same plane as the runner in the picture. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const guests = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest]].filter(([, v]) => v);
  return (
    <div className="jjm" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={guests.length ? "" : undefined}>
      <img className="jjm-art" src="/templates/bizcard/go-jajam/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <img className="jjm-logo" src={f.logo} alt="" />}
      <div className="jjm-room">
        <div className="jjm-cloth">
          <div className="jjm-text">
            <div>
              {f.blessing && <p className="jjm-blessing">{f.blessing}</p>}
              <p className="jjm-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
              <h1 className="jjm-name" style={fit(f.name, 9)}>{f.name}</h1>
              {f.category && <p className="jjm-category">{f.category}</p>}
            </div>
            {f.date && (
              <div className="jjm-date">
                <p><span>{f.date.weekday}</span><span>{f.time}</span></p>
                <b>{f.date.day}</b>
                <p><span>{f.date.month}</span><span>{f.date.year}</span></p>
              </div>
            )}
            {(f.venue || f.address) && <div>{f.venue && <p className="jjm-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
            {guests.length > 0 && <div className="jjm-guests">{guests.map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}</div>}
            {f.offer && <p className="jjm-offer">{s.offer}: {f.offer}</p>}
            {(line || !f.date) && <p className="jjm-line">{line || s.joinUs}</p>}
          </div>
          {f.owner && <p className="jjm-owner"><i>{s.hosts}</i> {f.owner}</p>}
        </div>
      </div>
    </div>
  );
}
