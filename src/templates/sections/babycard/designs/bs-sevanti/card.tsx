import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** A coral pallu falls down the left edge into sevanti flowers; the words hang beside it, set against its hem. */
export function Card({ f, s }: CardDesignProps) {
  const long = f.names.length > 34;
  return (
    <div className="svt">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="svt-art" src="/templates/babycard/bs-sevanti/pallu.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="svt-text" data-long={long || undefined} data-bare={!f.date || undefined}>
        <div className="svt-head">
          {f.blessing && <p>{f.blessing}</p>}
          <p className="svt-ceremony" style={size(f.ceremony, 12)}>{f.ceremony}</p>
          {!long && <p>{f.opening}</p>}
        </div>
        {f.names && (
          <div className="svt-who">
            <p className="svt-label">{f.honour}</p>
            {f.first && <p className="svt-name" style={size(f.first, 9)}>{f.first}</p>}
            {f.second && <p className="svt-name" style={size(f.second, 9)}>{f.first && <span>&amp; </span>}{f.second}</p>}
          </div>
        )}
        {f.date && (
          <div className="svt-when">
            <p className="svt-day">{f.date.day}</p>
            <p className="svt-month">{f.date.month} <br />{f.date.year}</p>
            <p className="svt-time">{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="svt-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts && <p><span className="svt-label">{s.hosts}</span><br />{f.hosts}</p>}
      </div>
    </div>
  );
}
