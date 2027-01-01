/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** An elephant calf asleep in a peanut-shell swing; the cords frame the names, the place is written on the clouds. */
export function Card({ f, s, locale }: CardDesignProps) {
  const room = locale === "en" ? 7 : 5;
  const when = f.date ? [f.date.weekday, f.time].filter(Boolean) : [];
  return (
    <div className="shg">
      <img className="shg-art" src="/templates/babycard/bs-shing/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="shg-cords">
        <div>
          {f.blessing && <p className="shg-small">{f.blessing}</p>}
          <p className="shg-open">{s.littleOne}</p>
        </div>
        <div className="shg-names">
          {f.first && <p style={size(f.first, room)}>{f.first}</p>}
          {f.first && f.second && <i aria-hidden="true"><span>&amp;</span></i>}
          {f.second && <p style={size(f.second, room)}>{f.second}</p>}
        </div>
        <p className="shg-ceremony" style={size(f.ceremony, 15)}>{f.ceremony}</p>
        {f.date && (
          <div className="shg-date">
            <p className="shg-on">{f.date.day} {f.date.month} {f.date.year}</p>
            <p className="shg-small">{when.map((w) => <span key={w}>{w}</span>)}</p>
          </div>
        )}
      </div>
      <div className="shg-clouds">
        {f.venue && <p className="shg-venue" style={size(f.venue, 24)}>{f.venue}</p>}
        {f.address && <p className="shg-small">{f.address}</p>}
        {f.hosts && <p className="shg-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
