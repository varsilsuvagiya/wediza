/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** A patchwork teddy waits at the window; the date is written on the moon and the address on the sill. */
export function Card({ f, s, locale }: CardDesignProps) {
  const room = locale === "en" ? 11 : 7;
  return (
    <div className="bhl">
      <img className="bhl-art" src="/templates/babycard/bs-bhalu/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="bhl-sky">
        {f.blessing && <p className="bhl-bless">{f.blessing}</p>}
        <p className="bhl-open">{s.littleOne}</p>
        <div className="bhl-names">
          {f.first && <p style={size(f.first, room)}>{f.first}</p>}
          {f.first && f.second && <i aria-hidden="true">&amp;</i>}
          {f.second && <p style={size(f.second, room)}>{f.second}</p>}
        </div>
      </div>
      {f.date && (
        <div className="bhl-moon">
          <p>{f.date.weekday}</p>
          <p className="bhl-day">{f.date.day}</p>
          <p>{f.date.month} {f.date.year}</p>
          {f.time && <p className="bhl-time">{f.time}</p>}
        </div>
      )}
      <div className="bhl-side">
        <p className="bhl-for">{f.honour}</p>
        <p className="bhl-ceremony" style={size(f.ceremony, 13)}>{f.ceremony}</p>
        {f.hosts && <p className="bhl-hosts"><span>{s.hosts}</span> {f.hosts}</p>}
      </div>
      {(f.venue || f.address) && (
        <div className="bhl-sill">
          {f.venue && <p className="bhl-venue" style={size(f.venue, 26)}>{f.venue}</p>}
          {f.address && <p className="bhl-address">{f.address}</p>}
        </div>
      )}
    </div>
  );
}
