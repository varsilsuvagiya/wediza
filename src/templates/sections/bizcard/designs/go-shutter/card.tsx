/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A shop on its first morning: name on the signboard, the date painted on the half-raised shutter, the address in the light of the shop. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const guests = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest]].filter(([, v]) => v);
  return (
    <div className="shr" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={guests.length ? "" : undefined}>
      <img className="shr-art" src="/templates/bizcard/go-shutter/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="shr-sign">
        {f.logo && <img className="shr-logo" src={f.logo} alt="" />}
        <div>
          <h1 className="shr-name" style={fit(f.name, f.logo ? 9 : 11)}>{f.name}</h1>
          {f.category && <p className="shr-category">{f.category}</p>}
        </div>
      </div>
      <div className="shr-shutter">
        {f.blessing && <p className="shr-blessing">{f.blessing}</p>}
        <p className="shr-ceremony" style={fit(f.ceremony, 13)}>{f.ceremony}</p>
        {f.date && (
          <div className="shr-date">
            <b>{f.date.day}</b>
            <p><span>{f.date.month} {f.date.year}</span><span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span></p>
          </div>
        )}
      </div>
      {f.offer && <p className="shr-bill"><i>{s.offer}</i>{f.offer}</p>}
      <div className="shr-room">
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="shr-venue">{f.venue}</p>}
            {f.address && <p className="shr-address">{f.address}</p>}
          </div>
        )}
        {guests.map(([label, v]) => <p key={label} className="shr-guest"><i>{label}</i>{v}</p>)}
        {(line || !(f.venue || f.address || guests.length)) && <p className="shr-line">{line || s.joinUs}</p>}
      </div>
      {f.owner && <p className="shr-owner"><i>{s.hosts}</i>{f.owner}</p>}
    </div>
  );
}
