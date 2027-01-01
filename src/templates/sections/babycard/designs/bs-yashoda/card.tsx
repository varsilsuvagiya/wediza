/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
/** Names may wrap, so the longest word decides their size. */
const word = (text: string) => text.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");

/** A kadamb tree frames the card: the occasion stands beside the hanging butter pot, the names under it, the calf below. */
export function Card({ f, s }: CardDesignProps) {
  const long = f.first.length + f.second.length > 28;
  return (
    <div className="ysh" data-long={long ? "" : undefined}>
      <img className="ysh-art" src="/templates/babycard/bs-yashoda/kadamb.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ysh-what">
        {f.blessing && <p className="ysh-blessing">{f.blessing}</p>}
        <p>{s.joinUs}</p>
        <p className="ysh-ceremony" style={size(word(f.ceremony), 7)}>{f.ceremony}</p>
      </div>
      <div className="ysh-text">
        <div>
          <p className="ysh-honour">{f.honour}</p>
          <p className="ysh-name" style={size(word(f.first), 7)}>{f.first}</p>
          {f.second && <><p className="ysh-and"><span>&amp;</span></p><p className="ysh-name" style={size(word(f.second), 7)}>{f.second}</p></>}
        </div>
        {f.date && (
          <div className="ysh-date">
            <p>{f.date.weekday}</p>
            <p className="ysh-day">{f.date.day}</p>
            <p>{f.date.month} {f.date.year}</p>
            {f.time && <p className="ysh-time">{s.onwards(f.time)}</p>}
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="ysh-venue" style={size(f.venue, 24)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts && <p className="ysh-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
