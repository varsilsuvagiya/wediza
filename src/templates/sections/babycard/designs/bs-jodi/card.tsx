import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Everything comes in pairs, like the mojdi below: a name on each side, then the day on the left and the place on the right. */
export function Card({ f, s, locale }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const full = f.names.length + f.venue.length + f.address.length + f.hosts.length + f.message.length > 190;
  return (
    <div className="jod" data-full={full || undefined} data-bare={(!f.date && !f.venue) || undefined} data-one={people.length < 2 || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jod-art" src="/templates/babycard/bs-jodi/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {f.blessing && <p className="jod-blessing">{f.blessing}</p>}
      <p className="jod-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
      <p className="jod-honour">{f.honour}</p>
      <h2 style={fit(longest, locale === "en" ? 11 : 12)}>
        {people.map((n, i) => <span key={i}>{i > 0 && <i>&amp;</i>}{n}</span>)}
      </h2>
      {f.message && <p className="jod-message">{f.message}</p>}
      {(f.date || f.time || f.venue || f.address) && (
        <div className="jod-pair">
          {(f.date || f.time) && (
            <div>
              {f.date && <p className="jod-big">{f.date.day} {f.date.month}</p>}
              {f.date && <p>{f.date.weekday}, {f.date.year}</p>}
              {f.time && <p>{s.onwards(f.time)}</p>}
            </div>
          )}
          {(f.venue || f.address) && (
            <div>
              {f.venue && <p className="jod-big">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
      )}
      <p className="jod-hosts">{f.hosts ? <>{s.hosts}{locale === "en" ? " " : ": "}<b>{f.hosts}</b></> : s.awaiting}</p>
    </div>
  );
}
