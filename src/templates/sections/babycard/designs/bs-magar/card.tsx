/* eslint-disable @next/next/no-img-element -- card art and the customer's photo are placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** The invitation floats on a pond; a crocodile smiles along the foot. A photo rests on the lily pad in place of the lotus. */
export function Card({ f, s, locale }: CardDesignProps) {
  const photo = f.photos[0];
  const room = locale === "en" ? 10 : 7;
  return (
    <div className="mgr">
      <img className="mgr-art" src="/templates/babycard/bs-magar/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {photo && <img className="mgr-photo" src={photo} width={480} height={480} alt="" loading="eager" />}
      <div className="mgr-side">
        {f.blessing && <p className="mgr-small">{f.blessing}</p>}
        <p className="mgr-small">{s.littleOne}</p>
      </div>
      <div className="mgr-water">
        <p className="mgr-ceremony" style={size(f.ceremony, 13)}>{f.ceremony}</p>
        <p className="mgr-small">{f.honour}</p>
        <div className="mgr-names">
          {f.first && <p style={size(f.first, room)}>{f.first}</p>}
          {f.second && <p style={size(f.second, room)}>{f.first && <span>&amp; </span>}{f.second}</p>}
        </div>
        {(f.date || f.venue || f.address) && (
          <div className="mgr-facts">
            {f.date && (
              <div>
                <p className="mgr-lead">{f.date.day} {f.date.month}</p>
                <p>{f.date.weekday}, {f.date.year}</p>
                {f.time && <p>{f.time}</p>}
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="mgr-lead" style={size(f.venue, 15)}>{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {f.hosts && <p className="mgr-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
