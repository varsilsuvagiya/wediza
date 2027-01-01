import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of both names together that fit on one line of the band, and of one name on a line of its own. */
const LINE = { en: 10, gu: 6, hi: 6 };
const WHOLE = { en: 12, gu: 9, hi: 9.5 };

/** A painted scroll read from the top: the bird pair, the names in the rani band, then the words on plain cloth. */
export function ChitrakathiCard({ f, s, locale }: CardDesignProps) {
  const both = f.first + f.second;
  const stacked = Number(fit(both, LINE[locale])["--fit"]) < 0.72;
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const size = stacked ? fit(longest, WHOLE[locale]) : fit(both, LINE[locale]);
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="chk" data-full={full || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="chk-scene" src="/templates/ecard/ec-chitrakathi/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="chk-band" data-stacked={stacked || undefined}>
        <div className="chk-names" style={size}>
          <h2>{f.first}{stacked && <span> &amp;</span>}</h2>
          {f.first && f.second && !stacked && <span aria-hidden="true">&amp;</span>}
          {f.second && <h2>{f.second}</h2>}
        </div>
        {(f.firstParents || f.secondParents) && (
          <div className="chk-parents">
            {f.firstParents && <p>{f.firstParents}</p>}
            {f.secondParents && <p>{f.secondParents}</p>}
          </div>
        )}
      </div>
      <div className="chk-cloth">
        <div>
          <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
          <p className="chk-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
        </div>
        {f.message && <p className="chk-message">{f.message}</p>}
        {f.date && (
          <div>
            <p className="chk-date" style={fit(f.date.day + f.date.month + f.date.year, 15)}>{f.date.day} {f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="chk-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
