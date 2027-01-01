import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** The family's own verse set large, like the words of a song, between five threads of notes and a dholak. */
export function Card({ f, s, locale }: CardDesignProps) {
  const verse = f.message || f.opening;
  const long = f.names.length > 28;
  const size = Math.min(locale === "en" ? 14 : 12, ((locale === "en" ? 91 : 74) * (long ? 0.84 : 1)) / Math.sqrt(verse.length));
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const list = f.functions.length > 1 ? f.functions : [];
  const place = [f.venue, f.address].filter(Boolean);
  return (
    <div className="soh" data-long={long || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="soh-scene" src="/templates/babycard/bs-sohar/scene.webp" alt="" width={1080} height={2160} loading="eager" />
      <div className="soh-words">
        {f.blessing && <p className="soh-blessing">{f.blessing}</p>}
        <p className="soh-verse" style={{ "--verse": `${size.toFixed(2)}cqw` } as CSSProperties}>{verse}</p>
      </div>
      <div className="soh-who">
        {list.length === 0 && <h1 style={fit(f.ceremony, 26)}>{f.ceremony}</h1>}
        <h2 style={fit(longest, 15)}>{[f.first, f.second].filter(Boolean).map((name, i) => <span key={i}>{i > 0 && "& "}{name}</span>)}</h2>
      </div>
      <div className="soh-facts" data-one={place.length === 0 || undefined}>
        <div>
          <p className="soh-date" data-save={!f.date || undefined}>{f.date ? f.date.long : s.saveTheDate}</p>
          {list.length > 0 ? (
            <ul>{list.map((e, i) => <li key={i}><b>{e.name}</b>{e.time && <span>{e.time}</span>}</li>)}</ul>
          ) : (
            f.date && <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          )}
        </div>
        {(place.length > 0 || f.hosts) && (
          <div>
            {f.venue && <p className="soh-date">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
            {f.hosts && <p className="soh-hosts">{f.hosts}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
