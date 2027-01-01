import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Short names stand inside the ring of bangles. Long ones do not fit there, so the ring then holds the ceremony and the day, and the names follow below. */
export function Card({ f, s, locale }: CardDesignProps) {
  const people = [f.first, f.second].filter(Boolean);
  const longest = people.reduce((a, n) => (n.length > a.length ? n : a), "");
  const inRing = longest.length <= 9;
  const names = people.map((n, i) => <span key={i}>{i > 0 && <i>&amp; </i>}{n}</span>);
  const facts = Boolean(f.date || f.time || f.venue || f.address);
  return (
    <div className="val" data-long={!inRing || undefined} data-bare={!facts || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="val-art" src="/templates/babycard/bs-valaiyal/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="val-ring">
        {f.blessing && <p className="val-blessing">{f.blessing}</p>}
        <p>{f.honour}</p>
        {inRing ? <h2 style={fit(longest, 6)}>{names}</h2> : <><p className="val-ceremony">{f.ceremony}</p>{f.date && <p className="val-strong">{f.date.day} {f.date.month} {f.date.year}</p>}{(f.date || f.time) && <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>}</>}
      </div>
      <div className="val-below">
        {inRing ? <p className="val-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p> : <h2>{names}</h2>}
        {facts && (
          <div className="val-facts">
            {inRing && f.date && <p className="val-day">{f.date.day}</p>}
            <div>
              {inRing && f.date && <p className="val-strong">{f.date.month} {f.date.year}</p>}
              {inRing && (f.date || f.time) && <p>{[f.date?.weekday, f.time && s.onwards(f.time)].filter(Boolean).join(", ")}</p>}
              {f.venue && <p className="val-strong val-venue">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          </div>
        )}
        {f.message && <p className="val-message">{f.message}</p>}
        <p className="val-hosts">{f.hosts ? <>{s.hosts}{locale === "en" ? " " : ": "}<b>{f.hosts}</b></> : s.awaiting}</p>
      </div>
    </div>
  );
}
