/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
const art = "/templates/babycard/bs-kaathi";

/** A lacquered Sankheda toy horse rocking on paper clouds, in front of a paper sun. */
export function Card({ f }: CardDesignProps) {
  const names = f.names.length > 16 ? [f.first, f.second].filter(Boolean) : [f.names];
  return (
    <div className="kth" data-long={f.names.length > 30 ? "" : undefined}>
      <img className="kth-sky" src={`${art}/sky.webp`} width={1080} height={2160} alt="" loading="eager" />
      <img className="kth-horse" src={`${art}/horse.webp`} width={800} height={784} alt="" loading="eager" />
      <img className="kth-cloud" src={`${art}/cloud.webp`} width={1080} height={780} alt="" loading="eager" />

      <div className="kth-top">
        {f.blessing && <p className="kth-blessing">{f.blessing}</p>}
        <p className="kth-opening">{f.opening}</p>
        <h1 className="kth-names">
          {names.map((n, i) => (
            <span key={i} style={size(n, 13)}>{i > 0 && <i>&amp; </i>}{n}</span>
          ))}
        </h1>
        <p className="kth-honour">{f.honour}</p>
      </div>

      <div className="kth-foot">
        <h2 className="kth-ceremony" style={size(f.ceremony, 20)}>{f.ceremony}</h2>
        {f.date && (
          <div className="kth-date">
            <p>{f.date.weekday}<br />{f.time}</p>
            <p className="kth-day">{f.date.day}</p>
            <p>{f.date.month}<br />{f.date.year}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <p className="kth-where">{f.venue && <b>{f.venue}</b>} {f.address}</p>
        )}
        {(f.hosts || f.message) && <p className="kth-hosts">{f.hosts || f.message}</p>}
      </div>
    </div>
  );
}
