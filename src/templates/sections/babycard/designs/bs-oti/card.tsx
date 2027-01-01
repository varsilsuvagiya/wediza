import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** The thali fills the upper right; everything is written flush left on the cloth under it, beside the woven border. */
export function Card({ f, s, locale }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const stacked = people.join("").length > (locale === "en" ? 9 : 16);
  const full = f.names.length + f.venue.length + f.address.length + f.hosts.length + f.message.length > 190;
  return (
    <div className="oti" data-full={full || undefined} data-bare={(!f.date && !f.venue) || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="oti-art" src="/templates/babycard/bs-oti/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {f.blessing && <p className="oti-blessing">{f.blessing}</p>}
      <p className="oti-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
      <p className="oti-honour">{f.honour}</p>
      <h2 className="oti-names" style={fit(stacked ? longest : f.names, 14)}>
        {stacked ? people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>) : f.names}
      </h2>
      {f.message && <p className="oti-message">{f.message}</p>}
      {(f.date || f.time || f.venue || f.address) && (
        <div className="oti-facts">
          {(f.date || f.time) && (
            <div>
              {f.date && <p className="oti-big">{f.date.day} {f.date.month}</p>}
              {f.date && <p>{f.date.weekday}, {f.date.year}</p>}
              {f.time && <p>{s.onwards(f.time)}</p>}
            </div>
          )}
          {(f.venue || f.address) && (
            <div>
              {f.venue && <p className="oti-big">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
      )}
      <p className="oti-hosts">{f.hosts ? <>{s.hosts}{locale === "en" ? " " : ": "}<b>{f.hosts}</b></> : s.youAreInvited}</p>
    </div>
  );
}
