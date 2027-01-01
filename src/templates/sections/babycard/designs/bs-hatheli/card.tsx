import type { ReactNode } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Two hennaed palms hold a pair of booties; above them the card reads like a ruled page, label on the left, answer on the right. */
export function Card({ f, s }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const full = longest.length > 14 || f.venue.length + f.address.length + f.hosts.length > 100;
  const row = (label: string, body: ReactNode, key: string) => (
    <div className="hth-row" key={key}>
      <dt>{label}</dt>
      <dd>{body}</dd>
    </div>
  );
  const rows = [
    people.length > 0 && row(f.honour, (
      <h2 style={fit(longest, 9)}>{people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>)}</h2>
    ), "names"),
    (f.date || f.time) && row(f.date?.weekday ?? "", (
      <p className="hth-big">{f.date && <>{f.date.day} {f.date.month} {f.date.year}</>}{f.time && <small>{s.onwards(f.time)}</small>}</p>
    ), "date"),
    (f.venue || f.address) && row(s.venue, <>{f.venue && <p className="hth-big">{f.venue}</p>}{f.address && <p>{f.address}</p>}</>, "venue"),
    f.hosts && row(s.hosts, <p className="hth-hosts">{f.hosts}</p>, "hosts"),
  ].filter(Boolean);
  return (
    <div className="hth" data-full={full || undefined} data-bare={rows.length < 2 || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hth-art" src="/templates/babycard/bs-hatheli/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="hth-words">
        <div>
          {f.blessing && <p className="hth-blessing">{f.blessing}</p>}
          <p className="hth-open">{f.opening}</p>
          <p className="hth-ceremony" style={fit(f.ceremony, 12)}>{f.ceremony}</p>
        </div>
        <dl>{rows}</dl>
      </div>
    </div>
  );
}
