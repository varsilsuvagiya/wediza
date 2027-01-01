/* eslint-disable @next/next/no-img-element -- card art and the customer's photo are placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;
const art = "/templates/ecard/ec-neelam-ring";

/** A platinum ring with a sapphire (neelam). Its opening is the photo window; the stone lights the names. */
export function NeelamCard({ f }: CardDesignProps) {
  const photo = f.photos[0];
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  return (
    <div className="nlm">
      <img className="nlm-night" src={`${art}/night.webp`} width={1080} height={2160} alt="" loading="eager" />
      <div className="nlm-window" data-photo={photo ? "" : undefined}>
        {photo ? (
          <img className="nlm-photo" src={photo} width={760} height={726} alt="" loading="eager" />
        ) : (
          <>
            <img className="nlm-plate" src={`${art}/plate.webp`} width={760} height={760} alt="" loading="eager" />
            <div className="nlm-initials" aria-hidden="true">
              {f.initials[0] && <span>{f.initials[0]}</span>}
              {f.initials[0] && f.initials[1] && <i />}
              {f.initials[1] && <span>{f.initials[1]}</span>}
            </div>
          </>
        )}
      </div>
      <img className="nlm-beam" src={`${art}/beam.webp`} width={540} height={457} alt="" loading="eager" />
      <img className="nlm-ring" src={`${art}/ring.webp`} width={1000} height={1240} alt="" loading="eager" />

      <div className="nlm-text">
        <div className="nlm-names">
          {people.map((p, i) => (
            <div key={i} className="nlm-person">
              {i > 0 && <span className="nlm-and">&amp;</span>}
              <p className="nlm-name" style={size(p.name, 10)}>{p.name}</p>
              {p.parents && <p className="nlm-parents" style={size(p.parents, 52)}>{p.parents}</p>}
            </div>
          ))}
        </div>
        <div className="nlm-when">
          <p className="nlm-ceremony" style={size(f.ceremony, 20)}>{f.ceremony}</p>
          {f.date && (
            <div className="nlm-date">
              <p><span>{f.date.weekday}</span>{f.time && <span>{f.time}</span>}</p>
              <p className="nlm-day">{f.date.day}</p>
              <p><span>{f.date.month}</span><span>{f.date.year}</span></p>
            </div>
          )}
        </div>
        {(f.venue || f.address) && (
          <div className="nlm-where">
            {f.venue && <p className="nlm-venue" style={size(f.venue, 30)}>{f.venue}</p>}
            {f.address && <p className="nlm-address">{f.address}</p>}
          </div>
        )}
        {/* One closing line, so the lower half stays calm: who invites, or else the message. */}
        {(f.hosts || f.message) && <p className="nlm-close">{f.hosts || f.message}</p>}
      </div>
    </div>
  );
}
