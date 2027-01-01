import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A poster: the ceremony in big wood type under a little cape on the washing line, the facts on a printed blue block. */
export function Card({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const longest = names.reduce((a, b) => (b.length > a.length ? b : a), "");
  // English breaks into one word a line, so the longest word sets the size; the other scripts stay on one line.
  const word = locale === "en" ? f.ceremony.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "") : f.ceremony;
  const aside = f.message.length + f.hosts.length > 120 ? "" : f.message;
  return (
    <div className="chm" data-long={f.names.length > 28 || undefined} data-bare={(!f.date && !f.venue) || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="chm-scene" src="/templates/babycard/bs-champ/scene.webp" alt="" width={1080} height={2160} loading="eager" />
      <p className="chm-top"><span>{f.opening}</span>{f.blessing && <b>{f.blessing}</b>}</p>
      <h1 style={fit(word, locale === "en" ? 6.6 : 5.4)}>{f.ceremony}</h1>
      <div className="chm-block">
        <h2 style={fit(longest, locale === "en" ? 13 : 11)}>{names.map((name, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{name}</span>)}</h2>
        <div className="chm-facts">
          <p className="chm-day">{f.date ? <><b>{f.date.day}</b><span>{f.date.month}<br />{f.date.year}</span></> : <b>{s.saveTheDate}</b>}</p>
          <div>
            {f.date && <p className="chm-time">{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>}
            {f.venue && <p className="chm-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        </div>
        {(aside || f.hosts) && <div className="chm-foot">{aside && <p>{aside}</p>}{f.hosts && <p><b>{f.hosts}</b></p>}</div>}
      </div>
    </div>
  );
}
