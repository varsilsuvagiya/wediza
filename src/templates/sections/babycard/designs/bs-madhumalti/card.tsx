/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** Cut-cloth elephants under a madhumalti creeper; the words are set to the right, against the climbing stem. */
export function Card({ f, s, locale }: CardDesignProps) {
  const room = locale === "en" ? 9 : 6;
  return (
    <div className="mdh">
      <img className="mdh-art" src="/templates/babycard/bs-madhumalti/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="mdh-text">
        {f.blessing && <p className="mdh-small">{f.blessing}</p>}
        <p className="mdh-small">{s.joinUs}</p>
        <p className="mdh-ceremony" style={size(f.ceremony, 11)}>{f.ceremony}</p>
        <p className="mdh-for">{f.honour}</p>
        {f.first && <p className="mdh-name" style={size(f.first, room)}>{f.first}</p>}
        {f.second && <p className="mdh-name" style={size(f.second, room)}>{f.first && <span>&amp; </span>}{f.second}</p>}
        {f.date && (
          <p className="mdh-date">
            <b>{f.date.day} {f.date.month} {f.date.year}</b>
            <span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span>
          </p>
        )}
        {(f.venue || f.address) && (
          <div className="mdh-where">
            {f.venue && <p className="mdh-venue" style={size(f.venue, 20)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
      {f.hosts && <p className="mdh-hosts" style={size(f.hosts, 24)}><span>{s.hosts} {f.hosts}</span></p>}
    </div>
  );
}
