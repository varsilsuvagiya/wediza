/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A balcony at blue hour: two cups of chai and one tiny silver cup. The text floats in the evening sky. */
export function Card({ f, s, locale }: CardDesignProps) {
  const long = Math.max(f.first.length, f.second.length) > 7 || !f.second;
  return (
    <div className="tcp" lang={locale} data-stack={long ? "" : undefined} data-long={f.names.length > 26 ? "" : undefined}>
      <img className="tcp-art" src="/templates/babycard/bs-teen-cup/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="tcp-text">
        <div>
          {f.blessing && <p className="tcp-bless">{f.blessing}</p>}
          <p className="tcp-open">{f.opening}</p>
          <p className="tcp-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
        </div>
        {f.first && (
          <div>
            <p className="tcp-honour">{f.honour}</p>
            <div className="tcp-names">
              <p style={fit(f.first, 8)}>{f.first}</p>
              {f.second && <i>&amp;</i>}
              {f.second && <p style={fit(f.second, 8)}>{f.second}</p>}
            </div>
          </div>
        )}
        {f.date && (
          <div className="tcp-date">
            <p><span>{f.date.weekday}</span>{f.time && <span>{f.time}</span>}</p>
            <p className="tcp-day">{f.date.day}</p>
            <p><span>{f.date.month}</span><span>{f.date.year}</span></p>
          </div>
        )}
        {(f.venue || f.address || f.hosts || f.message) && (
          <div>
            {f.venue && <p className="tcp-venue" style={fit(f.venue, 30)}>{f.venue}</p>}
            {f.address && <p className="tcp-small">{f.address}</p>}
            {(f.hosts || f.message) && <p className="tcp-small tcp-hosts">{f.hosts ? `${s.hosts} ${f.hosts}` : f.message}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
