/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A cane basket seen from above, lined with leaves and a quilt, empty and waiting. The text lies on the cloth below it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const place = f.venue || f.address;
  return (
    <div className="tok" lang={locale} data-long={f.names.length > 26 ? "" : undefined}>
      <img className="tok-art" src="/templates/babycard/bs-tokri/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="tok-text">
        <div className="tok-head">
          {f.blessing && <p className="tok-bless">{f.blessing}</p>}
          <p className="tok-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</p>
          <p className="tok-open">{f.opening}</p>
        </div>
        {f.first && (
          <div className="tok-names">
            <p className="tok-name" style={fit(f.first, 9)}>{f.first}</p>
            {f.second && <p className="tok-name tok-second" style={fit(f.second, 9)}><i>&amp;</i> {f.second}</p>}
            <p className="tok-honour">{f.honour}</p>
          </div>
        )}
        {(f.date || place) && (
          <div className="tok-facts">
            {f.date && (
              <div>
                <p className="tok-big">{f.date.day} {f.date.month}</p>
                <p>{f.date.weekday}, {f.date.year}</p>
                {f.time && <p>{s.onwards(f.time)}</p>}
              </div>
            )}
            {place && (
              <div>
                {f.venue && <p className="tok-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {(f.hosts || f.message) && <p className="tok-hosts">{f.hosts ? <><i>{s.hosts}</i> {f.hosts}</> : f.message}</p>}
      </div>
    </div>
  );
}
