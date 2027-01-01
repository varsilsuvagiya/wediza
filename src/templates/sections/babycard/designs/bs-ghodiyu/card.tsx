/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
const art = "/templates/babycard/bs-ghodiyu";

/** The Gujarati swing cradle: its turned-wood stand frames the invitation, its cloth is block printed. */
export function Card({ f, s }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  return (
    <div className="ghd" data-long={f.names.length > 30 ? "" : undefined}>
      <img className="ghd-wall" src={`${art}/wall.webp`} width={1080} height={2160} alt="" loading="eager" />
      <img className="ghd-cradle" src={`${art}/cradle.webp`} width={864} height={1728} alt="" loading="eager" />
      {f.blessing && <p className="ghd-blessing">{f.blessing}</p>}
      <div className="ghd-text">
        <div className="ghd-head">
          <p>{s.joinUs}</p>
          <h1 className="ghd-ceremony" style={size(f.ceremony, 12)}>{f.ceremony}</h1>
        </div>
        <div>
          <p className="ghd-honour">{f.honour}</p>
          {people.map((n, i) => (
            <p key={i} className="ghd-name" style={size(n, people.length > 1 ? 12 : 10)}>{i > 0 && <i>&amp; </i>}{n}</p>
          ))}
        </div>
        {f.date && (
          <div className="ghd-when">
            <p className="ghd-date">{f.date.day} {f.date.month} {f.date.year}</p>
            <p className="ghd-time">{f.date.weekday}{f.time && `, ${f.time}`}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="ghd-venue" style={size(f.venue, 24)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts ? <p className="ghd-hosts">{f.hosts}</p> : f.message && <p className="ghd-hosts">{f.message}</p>}
      </div>
    </div>
  );
}
