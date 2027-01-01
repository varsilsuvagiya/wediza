/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** A tiny lit door in an old tree; the seeds it sends out drift around the words in the mist above. */
export function Card({ f, s }: CardDesignProps) {
  const long = f.first.length + f.second.length > 28;
  return (
    <div className="pri" data-long={long ? "" : undefined}>
      <img className="pri-art" src="/templates/babycard/bs-pari/door.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="pri-text">
        {f.blessing && <p className="pri-blessing">{f.blessing}</p>}
        <div>
          <p className="pri-open">{s.littleOne}</p>
          <p className="pri-ceremony" style={size(f.ceremony, 19)}>{f.ceremony}</p>
        </div>
        <div className="pri-who">
          <p className="pri-honour">{f.honour}</p>
          <p className="pri-name" style={size(f.names, 15)}>
            <span>{f.first}</span>{f.second && <> <span><i>&amp;</i>{"\u00a0"}{f.second}</span></>}
          </p>
        </div>
        {f.date && (
          <div className="pri-date">
            <p>{f.date.weekday}</p>
            <p className="pri-day"><b>{f.date.day}</b> {f.date.month} {f.date.year}</p>
            {f.time && <p>{s.onwards(f.time)}</p>}
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="pri-venue" style={size(f.venue, 26)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts && <p className="pri-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
