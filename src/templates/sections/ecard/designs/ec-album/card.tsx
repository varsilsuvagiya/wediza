/* Album: a linen page with a mounted print and a pressed cosmos (scripts/render/ecard/ec-album.py). Without a photo the print is a cyanotype with the initials. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const art = (name: string) => `/templates/ecard/ec-album/${name}.webp`;

export function AlbumCard({ f, s, locale }: CardDesignProps) {
  const indic = locale !== "en";
  const room = { en: 8.5, gu: 5.8, hi: 5.4 }[locale];
  const words = [f.hosts, f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length;
  const photo = f.photos[0];
  return (
    <div className={`ab-card${indic ? " ab-indic" : ""}${words > 300 ? " ab-dense" : ""}`}>
      <div className="ab-spine" aria-hidden="true" />
      {/* eslint-disable @next/next/no-img-element */}
      <img className="ab-cord" src={art("cord")} alt="" width={200} height={900} loading="eager" />
      <div className="ab-print">
        <div className="ab-window">
          <img src={photo ?? art("cyano")} alt="" width={620} height={734} loading="eager" />
          {!photo && <p className="ab-initials" aria-hidden="true"><span>{f.initials[0]}</span>{f.initials[1] && <><i>&amp;</i><span>{f.initials[1]}</span></>}</p>}
        </div>
        <img className="ab-mount" src={art("mount")} alt="" width={1000} height={1180} loading="eager" />
        <img className="ab-flower" src={art("flower")} alt="" width={720} height={1230} loading="eager" />
      </div>
      {/* eslint-enable @next/next/no-img-element */}
      <div className="ab-text">
        <header className="ab-head">
          <p>{f.hosts && <>{f.hosts}<br /></>}{f.hosts ? s.inviteLine : s.youAreInvited}</p>
          <p className="ab-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        </header>
        <div className="ab-couple">
          <p className="ab-name" style={fit(f.first, room)}>{f.first}</p>
          {f.firstParents && <p className="ab-parents">{f.firstParents}</p>}
          {f.second && <p className="ab-name" style={fit(f.second, room)}>{f.first && <i>&amp;</i>}{f.second}</p>}
          {f.secondParents && <p className="ab-parents">{f.secondParents}</p>}
        </div>
        {f.message && <p className="ab-message">{f.message}</p>}
        {(f.date || f.venue || f.address) && (
          <div className="ab-facts">
            {f.date && (
              <div className="ab-when">
                <p className="ab-day">{f.date.day}</p>
                <p>{f.date.month} {f.date.year}<br />{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div className="ab-where">
                {f.venue && <p className="ab-venue">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
