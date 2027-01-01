import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of both names that stand side by side on the plate; longer pairs are engraved one above the other. */
const LINE = { en: 13, gu: 11, hi: 11 };
const STACK = { en: 13, gu: 8.5, hi: 8.5 };

/** A carved sheesham panel: the couple is engraved on the brass nameplate, the day and place stand inside the brass-wire inlay. */
export function SheeshamCard({ f, s, locale }: CardDesignProps) {
  const stacked = f.first.length + f.second.length > LINE[locale];
  const size = stacked ? fit(f.first.length > f.second.length ? f.first : f.second, STACK[locale]) : fit(f.first + f.second, LINE[locale] - 2);
  return (
    <div className="shm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="shm-wood" src="/templates/ecard/ec-sheesham/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="shm-call">
        <p>{f.hosts ? <><b style={fit(f.hosts, 42)}>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
        <p className="shm-ceremony" style={fit(f.ceremony, 26)}>{f.ceremony}</p>
      </div>
      <div className="shm-plate" data-stacked={stacked || undefined} style={size}>
        <div>
          <h2>{f.first}</h2>
          {f.firstParents && <p>{f.firstParents}</p>}
        </div>
        <span className="shm-and" aria-hidden>&amp;</span>
        <div>
          <h2>{f.second}</h2>
          {f.secondParents && <p>{f.secondParents}</p>}
        </div>
      </div>
      <div className="shm-facts" data-full={f.venue.length + f.address.length + f.message.length > 190 || undefined}>
        {f.date && <p className="shm-date" style={fit(f.date.long, 17)}>{f.date.long}</p>}
        {f.date && <p className="shm-time">{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>}
        {f.venue && <p className="shm-venue" style={fit(f.venue, 24)}>{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
        {f.message && <p className="shm-message">{f.message}</p>}
        {!f.venue && !f.message && <p className="shm-venue">{s.saveTheDate}</p>}
      </div>
    </div>
  );
}
