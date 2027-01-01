import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Shikara: you sit under the canopy. The curtain is drawn to the left, so all words hang from the right: the couple in the evening sky, the facts on the still water. */
export function ShikaraCard({ f, s, locale }: CardDesignProps) {
  const indic = locale !== "en";
  const longest = Math.max(f.first.length, f.second.length) > 10;
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  const second = longest ? `& ${f.second}` : f.second;
  const size = fit(f.first.length > second.length ? f.first : second, longest ? (indic ? 8 : 12) : indic ? 5.5 : 7);
  const name = (text: string, and?: boolean) => <h1 className="shk-name" style={size}>{and && <span className="shk-and">&amp; </span>}{text}</h1>;
  return (
    <div className="shk" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="shk-art" src="/templates/ecard/ec-shikara/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="shk-sky">
        <div>
          <p>{f.hosts ? <>{f.hosts} {s.inviteLine}</> : s.togetherInvite}</p>
          <h2 className="shk-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</h2>
        </div>
        <div className="shk-couple">
          {longest ? (
            <>
              {name(f.first)}
              {f.firstParents && <p>{f.firstParents}</p>}
              {f.second && name(f.second, true)}
              {f.secondParents && <p>{f.secondParents}</p>}
            </>
          ) : (
            <>
              <div className="shk-pair">
                {f.second && <span className="shk-amp" aria-hidden="true">&amp;</span>}
                <div>{name(f.first)}{f.second && name(f.second)}</div>
              </div>
              {f.firstParents && <p>{f.firstParents}</p>}
              {f.secondParents && <p>{f.secondParents}</p>}
            </>
          )}
        </div>
      </div>
      <div className="shk-lake">
        {f.date && (
          <p className="shk-date">{f.date.day} {f.date.month} {f.date.year}<span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span></p>
        )}
        {(f.venue || f.address) && <div>{f.venue && <p className="shk-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
        {f.message && <p>{f.message}</p>}
      </div>
    </div>
  );
}
