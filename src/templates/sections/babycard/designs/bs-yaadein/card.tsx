/* eslint-disable @next/next/no-img-element */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A memory-book page: the family's photo (or a drawn one) in an instant frame, the names written by hand, the date on a ticket. */
export function Card({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const longest = names.reduce((a, b) => (b.length > a.length ? b : a), "");
  const notes = [f.venue, f.address, f.message, f.hosts].join("").length;
  const message = notes > 230 ? "" : f.message; // the address and the hosts come first when the page is full
  return (
    <div className="yad" data-long={notes > 150 || undefined}>
      <img className="yad-scene" src="/templates/babycard/bs-yaadein/scene.webp" alt="" width={1080} height={2160} loading="eager" />
      <div className="yad-photo">
        <img src={f.photos[0] ?? "/templates/babycard/bs-yaadein/picture.webp"} alt="" width={648} height={648} loading="eager" />
        <h1 style={fit(f.ceremony, locale === "en" ? 13 : 10)}>{f.ceremony}</h1>
      </div>
      {f.blessing && <p className="yad-blessing">{f.blessing}</p>}
      <div className="yad-names">
        <p>{f.opening}</p>
        <h2 data-two={f.names.length > 15 || undefined} style={fit(longest, locale === "en" ? 18 : locale === "gu" ? 7.5 : 8.8)}>{names.map((name, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{name}</span>)}</h2>
      </div>
      <div className="yad-ticket">
        {f.date ? (
          <>
            <b>{f.date.day}</b>
            <p><strong>{f.date.month}</strong> {f.date.year}<br />{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
          </>
        ) : (
          <p className="yad-save">{s.saveTheDate}</p>
        )}
      </div>
      <div className="yad-notes">
        {f.venue && <p className="yad-venue" style={fit(f.venue, 22)}>{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
        {message ? <p className="yad-message">{message}</p> : !f.venue && <p className="yad-message">{s.awaiting}</p>}
        {f.hosts && <p className="yad-hosts">{f.hosts}</p>}
      </div>
    </div>
  );
}
