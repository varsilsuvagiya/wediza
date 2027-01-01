import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** The lap itself: the words stand over a bandhani chunri filled with blessings, the day set between two rows of tied dots. */
export function Card({ f, s, locale }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const stacked = people.join("").length > (locale === "en" ? 9 : 17);
  const full = f.names.length + f.venue.length + f.address.length + f.hosts.length + f.message.length > 190;
  return (
    <div className="chn" data-full={full || undefined} data-bare={(!f.date && !f.venue) || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="chn-art" src="/templates/babycard/bs-chunri/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {f.blessing && <p className="chn-blessing">{f.blessing}</p>}
      <p className="chn-open">{s.joinUs}</p>
      <p className="chn-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
      <p className="chn-honour">{f.honour}</p>
      <h2 className="chn-names" style={fit(stacked ? longest : f.names, locale === "en" ? 13 : 14)}>
        {stacked ? people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>) : f.names}
      </h2>
      {(f.date || f.time) && (
        <div className="chn-when">
          {f.date && <p>{f.date.weekday}<br />{f.date.month} {f.date.year}</p>}
          {f.date && <p className="chn-day">{f.date.day}</p>}
          {f.time && <p>{s.onwards(f.time)}</p>}
        </div>
      )}
      {f.venue && <p className="chn-venue">{f.venue}</p>}
      {f.address && <p className="chn-small">{f.address}</p>}
      {f.message && <p className="chn-message">{f.message}</p>}
      {f.hosts && <p className="chn-hosts">{s.hosts}{locale === "en" ? " " : ": "}<b>{f.hosts}</b></p>}
    </div>
  );
}
