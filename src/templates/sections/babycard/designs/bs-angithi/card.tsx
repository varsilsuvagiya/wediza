/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** An iron stove (angithi) with corn on the coals. Its sparks climb the right edge and become the stars over the names. */
export function Card({ f, s, locale }: CardDesignProps) {
  return (
    <div className="ang" lang={locale} data-long={f.names.length > 26 ? "" : undefined}>
      <img className="ang-art" src="/templates/babycard/bs-angithi/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ang-text">
        <div className="ang-head">
          {f.blessing && <p className="ang-bless">{f.blessing}</p>}
          <p className="ang-open">{f.opening}</p>
          <p className="ang-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
        </div>
        {f.first && (
          <div>
            <p className="ang-name" style={fit(f.first, 8)}>{f.first}</p>
            {f.second && <p className="ang-name ang-second" style={fit(f.second, 8)}><i>&amp;</i> {f.second}</p>}
            <p className="ang-honour">{f.honour}</p>
          </div>
        )}
        {(f.date || f.venue || f.address) && (
          <div className="ang-facts">
            {f.date && <p className="ang-date">{f.date.weekday}, {f.date.long}</p>}
            {f.time && <p>{s.onwards(f.time)}</p>}
            {(f.venue || f.address) && <p className="ang-where">{f.venue && <b>{f.venue}</b>}{f.address && <span>{f.address}</span>}</p>}
          </div>
        )}
        {(f.hosts || f.message) && <p className="ang-hosts">{f.hosts ? `${s.hosts} ${f.hosts}` : f.message}</p>}
      </div>
    </div>
  );
}
