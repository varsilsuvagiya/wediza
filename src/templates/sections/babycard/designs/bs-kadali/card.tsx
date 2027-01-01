import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A tall, narrow column of words in the lit doorway; the day stands between weekday and month like a nameplate. */
export function Card({ f, s, locale }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.join(" ").split(" ").reduce((a, n) => (n.length > a.length ? n : a), "");
  const stacked = people.join("").length > (locale === "en" ? 9 : 13);
  const full = f.names.length + f.venue.length + f.address.length + f.hosts.length + f.message.length > 190;
  return (
    <div className="kad" data-full={full || undefined} data-bare={(!f.date && !f.venue) || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kad-art" src="/templates/babycard/bs-kadali/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {f.blessing && <p className="kad-blessing">{f.blessing}</p>}
      <p className="kad-open">{s.littleOne}</p>
      <h2 style={fit(stacked ? longest : f.names, locale === "en" ? 6.6 : 10)}>
        {stacked ? people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>) : f.names}
      </h2>
      <p className="kad-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
      {f.date && (
        <div className="kad-date">
          <p>{f.date.weekday}</p>
          <p className="kad-day">{f.date.day}</p>
          <p>{f.date.month}<br />{f.date.year}</p>
        </div>
      )}
      {f.time && <p className="kad-time">{s.onwards(f.time)}</p>}
      {f.venue && <p className="kad-venue">{f.venue}</p>}
      {f.address && <p>{f.address}</p>}
      {f.message && <p className="kad-message">{f.message}</p>}
      {f.hosts && <p className="kad-hosts">{s.hosts}{locale === "en" ? " " : ": "}<b>{f.hosts}</b></p>}
    </div>
  );
}
