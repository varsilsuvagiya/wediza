/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A glazed pickle jar (achaar, the craving joke). Everything is printed on its paper label, like a home-made batch. */
export function Card({ f, s, locale }: CardDesignProps) {
  const where = [f.venue, f.address].some(Boolean);
  return (
    <div className="ach" lang={locale}>
      <img className="ach-art" src="/templates/babycard/bs-achaar/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ach-wall">
        <p className="ach-open">{f.blessing || f.opening}</p>
        {(f.hosts || f.message) && <p className="ach-hosts">{f.hosts ? <><i>{s.hosts}</i> {f.hosts}</> : f.message}</p>}
      </div>
      <div className="ach-label" data-long={f.names.length > 26 ? "" : undefined}>
        <div>
          <p className="ach-ceremony" style={fit(f.ceremony, 13)}>{f.ceremony}</p>
          {f.first && <p className="ach-honour">{f.honour}</p>}
        </div>
        {f.first && (
          <div className="ach-names">
            <p className="ach-name" style={fit(f.first, 9)}>{f.first}</p>
            {f.second && <p className="ach-and">&amp;</p>}
            {f.second && <p className="ach-name" style={fit(f.second, 9)}>{f.second}</p>}
          </div>
        )}
        {f.date && (
          <div className="ach-date">
            <p className="ach-day">{f.date.day}</p>
            <p>
              <span>{f.date.month} {f.date.year}</span>
              <span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span>
            </p>
          </div>
        )}
        {where && (
          <div className="ach-where">
            {f.venue && <p className="ach-venue" style={fit(f.venue, 24)}>{f.venue}</p>}
            {f.address && <p className="ach-address">{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
