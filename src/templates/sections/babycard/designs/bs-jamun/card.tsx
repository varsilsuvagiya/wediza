import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** At most two lines of lettering, split at the space nearest the middle. */
function twoLines(text: string): string[] {
  const words = text.split(" ");
  let best = [text];
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(...pair.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = pair;
  }
  return best;
}

/** Burgundy silk with gold-leaf jamun branches; the occasion is the picture's big off-centre lettering. */
export function Card({ f, s }: CardDesignProps) {
  const title = twoLines(f.ceremony);
  const longest = title.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <div className="jmn">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jmn-silk" src="/templates/babycard/bs-jamun/silk.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="jmn-text" data-long={f.names.length > 34 || undefined}>
        <div className="jmn-top">
          {f.blessing && <p className="jmn-blessing">{f.blessing}</p>}
          <p className="jmn-open">{f.opening}</p>
          <p className="jmn-title" style={size(longest, 7.4)}>{title.map((l, i) => <span key={i}>{l}</span>)}</p>
        </div>
        {f.names && (
          <div className="jmn-who">
            <p className="jmn-honour">{f.honour}</p>
            {[f.first, f.second].filter(Boolean).map((n, i) => (
              <p key={i} className="jmn-name" style={size(n, 15)}>{i > 0 && <i>&amp; </i>}{n}</p>
            ))}
            {f.message && f.message.length < 75 && <p className="jmn-message">{f.message}</p>}
          </div>
        )}
        {f.date && (
          <div className="jmn-date">
            <p className="jmn-day">{f.date.day}</p>
            <div>
              <p className="jmn-month">{f.date.month} {f.date.year}</p>
              <p>{[f.date.weekday, f.time && s.onwards(f.time)].filter(Boolean).join(", ")}</p>
            </div>
          </div>
        )}
        {(f.venue || f.address || f.hosts) && (
          <div className="jmn-where">
            {f.venue && <p className="jmn-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
            {f.hosts && <p className="jmn-hosts">{s.hosts} {f.hosts}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
