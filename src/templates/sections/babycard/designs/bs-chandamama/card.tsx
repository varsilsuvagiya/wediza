/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
const art = "/templates/babycard/bs-chandamama";

/** A crescent moon made up as a cradle. The names stand between the two sheer cloths that carry it. */
export function Card({ f }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const facts = Boolean(f.venue || f.address || f.hosts || f.message);
  const when = f.date && (
    <div className="cdm-when">
      <p className="cdm-date">{f.date.weekday}, {f.date.day} {f.date.month} {f.date.year}</p>
      {f.time && <p className="cdm-time">{f.time}</p>}
    </div>
  );
  return (
    <div className="cdm" data-long={f.names.length > 30 ? "" : undefined}>
      <img className="cdm-full" src={`${art}/sky.webp`} width={1080} height={2160} alt="" loading="eager" />
      <img className="cdm-moon" src={`${art}/moon.webp`} width={800} height={800} alt="" loading="eager" />
      <img className="cdm-full" src={`${art}/cloth.webp`} width={1080} height={2160} alt="" loading="eager" />
      <img className="cdm-clouds" src={`${art}/clouds.webp`} width={1080} height={800} alt="" loading="eager" />

      <div className="cdm-sky">
        {f.blessing && <p className="cdm-blessing">{f.blessing}</p>}
        <p className="cdm-opening">{f.opening}</p>
        <h1 className="cdm-names">
          {people.map((n, i) => (
            <span key={i}>
              {i > 0 && <i>&amp;</i>}
              <b style={size(n, 9)}>{n}</b>
            </span>
          ))}
        </h1>
        <p className="cdm-honour">{f.honour}</p>
      </div>

      <div className="cdm-foot">
        <h2 className="cdm-ceremony" style={size(f.ceremony, 20)}>{f.ceremony}</h2>
        {when}
        {facts && (
          <div className="cdm-where">
            {(f.venue || f.address) && <p>{f.venue && <b>{f.venue}</b>}{f.venue && f.address && <br />}{f.address}</p>}
            {(f.hosts || f.message) && <p className="cdm-hosts">{f.hosts || f.message}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
