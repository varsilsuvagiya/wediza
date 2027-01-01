/* eslint-disable @next/next/no-img-element -- card art and the customer's photo are placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
const art = "/templates/babycard/bs-ghughro";
const petals = Array.from({ length: 12 }, (_, i) => i * 30);

/** A turned wooden rattle with brass bells. Its ring is the photo window; its lacquer takes the accent colour. */
export function Card({ f, s }: CardDesignProps) {
  const photo = f.photos[0];
  const people = [f.first, f.second].filter(Boolean);
  return (
    <div className="ghg" data-dense={f.names.length + f.message.length / 4 > 56 ? "" : undefined}>
      <div className="ghg-head">
        {f.blessing && <p className="ghg-blessing">{f.blessing}</p>}
        <p className="ghg-opening">{s.joinUs}</p>
        <h1 className="ghg-ceremony" style={size(f.ceremony, 11)}>{f.ceremony}</h1>
      </div>

      <div className="ghg-toy" aria-hidden="true">
        <img className="ghg-shadow" src={`${art}/shadow.webp`} width={580} height={580} alt="" loading="eager" />
        <div className="ghg-window">
          {photo ? (
            <img className="ghg-photo" src={photo} width={700} height={700} alt="" loading="eager" />
          ) : (
            <>
              <svg className="ghg-motif" viewBox="-100 -100 200 200">
                <circle r="78" className="ghg-stitch" />
                {petals.map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <path className="ghg-petal" d="M0-70c-11-9-11-19 0-27 11 8 11 18 0 27Z" transform="translate(0 2)" />
                    <circle className="ghg-seed" r="2.6" cy="-79" transform="rotate(15)" />
                    <path className="ghg-sprig" d="M-9-63q9 7 18 0" />
                  </g>
                ))}
              </svg>
              <span className="ghg-initials">{f.initials.filter(Boolean).join(" ")}</span>
            </>
          )}
        </div>
        <img className="ghg-rattle" src={`${art}/rattle.webp`} width={1160} height={1160} alt="" loading="eager" />
        <div className="ghg-tint" />
      </div>

      <div className="ghg-text">
        <div>
          <p className="ghg-honour">{f.honour}</p>
          <div className="ghg-names">
            {people.map((n, i) => (
              <p key={i} className="ghg-name" style={size(n, people.length > 1 ? 15 : 12)}>
                {i > 0 && <span className="ghg-and">&amp; </span>}{n}
              </p>
            ))}
          </div>
          {f.message && <p className="ghg-message">{f.message}</p>}
        </div>
        {(f.date || f.venue || f.address) && (
          <div className="ghg-facts">
            {f.date && (
              <div className="ghg-date">
                <p className="ghg-day">{f.date.day}</p>
                <p>{f.date.month} {f.date.year}</p>
              </div>
            )}
            <div className="ghg-where">
              {f.date && <p className="ghg-time">{f.date.weekday}{f.time && `, ${f.time}`}</p>}
              {f.venue && <p className="ghg-venue" style={size(f.venue, 24)}>{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          </div>
        )}
        {f.hosts && <p className="ghg-hosts">{s.hosts} <b>{f.hosts}</b></p>}
      </div>
    </div>
  );
}
