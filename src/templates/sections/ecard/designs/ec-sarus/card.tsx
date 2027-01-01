import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Sarus: everything comes in pairs. One name from the left, one from the right, like the two cranes that call below them. */
export function SarusCard({ f, s, locale }: CardDesignProps) {
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  const name = (text: string, parents: string, side: "left" | "right") => (
    <div className={`srs-person srs-${side}`}>
      <h1 className="srs-name" style={fit(text, locale === "en" ? 9 : 7.5)}>{side === "right" && <span className="srs-and">&amp; </span>}{text}</h1>
      {parents && <p>{parents}</p>}
    </div>
  );
  return (
    <div className="srs" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="srs-art" src="/templates/ecard/ec-sarus/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="srs-text">
        <div>
          <p>{f.hosts ? <>{f.hosts} {s.inviteLine}</> : s.togetherInvite}</p>
          <h2 className="srs-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</h2>
        </div>
        <div>
          {name(f.first, f.firstParents, "left")}
          {f.second && name(f.second, f.secondParents, "right")}
        </div>
        <div className="srs-facts">
          {f.date && (
            <div>
              <p className="srs-big">{f.date.day} {f.date.month} {f.date.year}</p>
              <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
            </div>
          )}
          {(f.venue || f.address) && (
            <div className="srs-right">
              {f.venue && <p className="srs-big">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
        {f.message && <p className="srs-message">{f.message}</p>}
      </div>
    </div>
  );
}
