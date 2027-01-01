/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** A lion cub sleeps on a teak branch over the card; the ceremony stands in the dawn light, the rest hangs below. */
export function Card({ f, s, locale }: CardDesignProps) {
  const latin = locale === "en";
  return (
    <div className="gir">
      <img className="gir-art" src="/templates/babycard/bs-gir/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="gir-dawn">
        {f.blessing && <p className="gir-small">{f.blessing}</p>}
        <p className="gir-small">{s.joinUs}</p>
        <p className="gir-ceremony" style={size(f.ceremony, latin ? 12 : 8)}>{f.ceremony}</p>
      </div>
      <div className="gir-below">
        <div className="gir-who">
          <p className="gir-small">{f.honour}</p>
          <p className="gir-names" style={size(f.names, latin ? 15 : 10)}>{f.names}</p>
        </div>
        {(f.date || f.venue || f.address) && (
          <div className="gir-facts">
            {f.date && (
              <div className="gir-when">
                <p className="gir-day">{f.date.day}</p>
                <div>
                  <p>{f.date.weekday}</p>
                  <p className="gir-month">{f.date.month} {f.date.year}</p>
                </div>
                {f.time && <p className="gir-time">{f.time}</p>}
              </div>
            )}
            {(f.venue || f.address) && (
              <div className="gir-where">
                {f.venue && <p className="gir-venue" style={size(f.venue, 20)}>{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {f.hosts && <p className="gir-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
