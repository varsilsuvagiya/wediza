/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
const art = "/templates/babycard/bs-potli";

/** A patchwork quilt tied into a bundle and hung from a felt star. The words run down the left of its ribbon. */
export function Card({ f }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  return (
    <div className="ptl" data-long={f.names.length > 30 ? "" : undefined}>
      <img className="ptl-quilt" src={`${art}/quilt.webp`} width={1080} height={2160} alt="" loading="eager" />
      <img className="ptl-bundle" src={`${art}/potli.webp`} width={608} height={1600} alt="" loading="eager" />
      <div className="ptl-words">
        {f.blessing && <p className="ptl-blessing">{f.blessing}</p>}
        <p className="ptl-opening">{f.opening}</p>
        <div className="ptl-names">
          {people.map((n, i) => (
            <p key={i} className="ptl-name" style={size(n, 7)}>{i > 0 && <i>&amp; </i>}{n}</p>
          ))}
        </div>
        <p className="ptl-honour">{f.honour}</p>
        <h1 className="ptl-ceremony" style={size(f.ceremony, 11)}>{f.ceremony}</h1>
      </div>
      {f.date && (
        <div className="ptl-date">
          <p className="ptl-weekday">{f.date.weekday}</p>
          <p className="ptl-day">{f.date.day}</p>
          <p className="ptl-month">{f.date.month} {f.date.year}</p>
          {f.time && <p>{f.time}</p>}
        </div>
      )}
      {(f.venue || f.address || f.hosts || f.message) && (
        <div className="ptl-foot">
          {(f.venue || f.address) && (
            <div>
              {f.venue && <p className="ptl-venue" style={size(f.venue, 26)}>{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
          {(f.hosts || f.message) && <p className="ptl-hosts">{f.hosts || f.message}</p>}
        </div>
      )}
    </div>
  );
}
