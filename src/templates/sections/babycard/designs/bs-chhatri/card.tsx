/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
/** Names may wrap, so the longest word decides their size. */
const word = (text: string) => text.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");

/** A silk umbrella seen from above; its jasmine strings fall down the left, the words hang flush right beside them. */
export function Card({ f, s }: CardDesignProps) {
  return (
    <div className="chh" data-long={f.first.length + f.second.length > 28 ? "" : undefined}>
      <img className="chh-art" src="/templates/babycard/bs-chhatri/chhatri.webp" width={1080} height={2311} alt="" loading="eager" />
      <div className="chh-text">
        {f.blessing && <p className="chh-blessing">{f.blessing}</p>}
        <div className="chh-what">
          <p className="chh-open">{s.joinUs}</p>
          <p className="chh-ceremony" style={size(f.ceremony, 13)}>{f.ceremony}</p>
        </div>
        <div className="chh-who">
          <p className="chh-honour">{f.honour}</p>
          <p className="chh-name" style={size(word(f.first), 8)}>{f.first}</p>
          {f.second && <p className="chh-name" style={size(word(f.second), 8)}><span className="chh-and">&amp;</span>{"\u00a0"}{f.second}</p>}
        </div>
        {f.date && (
          <div className="chh-date">
            <p className="chh-rest"><span>{f.date.weekday}</span><span>{f.date.month} {f.date.year}</span>{f.time && <span>{f.time}</span>}</p>
            <p className="chh-day">{f.date.day}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div className="chh-where">
            {f.venue && <p className="chh-venue" style={size(f.venue, 24)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts && <p className="chh-hosts">{s.hosts} <b>{f.hosts}</b></p>}
      </div>
    </div>
  );
}
