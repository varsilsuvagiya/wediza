/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A hand-painted dhaba board: the ceremony on the ribbon, shaded sign-painter names, the date as a number plate. */
export function Card({ f, s, locale }: CardDesignProps) {
  return (
    <div className="dhb" lang={locale} data-long={f.names.length > 26 ? "" : undefined}>
      <img className="dhb-art" src="/templates/babycard/bs-dhaba/board.webp" width={1080} height={2160} alt="" loading="eager" />
      <p className="dhb-ceremony" style={fit(f.ceremony, 12)}>{f.ceremony}</p>
      <div className="dhb-text">
        <p className="dhb-open">{f.blessing || f.opening}</p>
        {f.first && (
          <div className="dhb-names">
            <p className="dhb-name" style={fit(f.first, 8)}>{f.first}</p>
            {f.second && <p className="dhb-name" style={fit(f.second, 8)}><i>&amp;</i> {f.second}</p>}
            <p className="dhb-honour">{f.honour}</p>
          </div>
        )}
        {f.date && (
          <div className="dhb-plate">
            <p>{f.date.day} {f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(" · ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="dhb-venue">{f.venue}</p>}
            {f.address && <p className="dhb-address">{f.address}</p>}
          </div>
        )}
      </div>
      {(f.hosts || f.message) && <p className="dhb-hosts">{f.hosts ? <><i>{s.hosts}</i> {f.hosts}</> : f.message}</p>}
    </div>
  );
}
