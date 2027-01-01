import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const chars = (...parts: string[]) => parts.join("").length;

/** Sonal: words ranged left on beaten gold, a kumkum seal with rice at the top right, a mango border at the foot. */
export function SonalCard({ f, s, locale }: CardDesignProps) {
  const words = chars(f.firstParents, f.secondParents, f.venue, f.address, f.message);
  const room = locale === "en" ? 8 : 5.6; // Gujarati and Hindi letters are wider
  return (
    <div className="snl" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="snl-art" src="/templates/ecard/ec-sonal/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <p className="snl-seal" aria-hidden="true"><span>{f.initials[0]}</span>{f.initials[1] && <><i /><span>{f.initials[1]}</span></>}</p>

      <header className="snl-head">
        {f.hosts && <p className="snl-hosts">{f.hosts}</p>}
        <p className="snl-invite">{f.hosts ? s.inviteLine : s.togetherInvite}</p>
        <h2 className="snl-ceremony" style={fit(f.ceremony, 22)}>{f.ceremony}</h2>
      </header>

      <div className="snl-body">
        <div className="snl-couple">
          <h1 className="snl-name" style={fit(f.first, room)}>{f.first}</h1>
          {f.firstParents && <p className="snl-parents">{f.firstParents}</p>}
          {f.second && (
            <>
              <h1 className="snl-name snl-second" style={fit(f.second, room * 0.77)}><small>&amp;</small> {f.second}</h1>
              {f.secondParents && <p className="snl-parents">{f.secondParents}</p>}
            </>
          )}
        </div>
        {f.date && (
          <div className="snl-date">
            <p className="snl-day">{f.date.day}</p>
            <p className="snl-when"><b>{f.date.month} {f.date.year}</b><span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span></p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="snl-venue" style={fit(f.venue, 30)}>{f.venue}</p>}
            {f.address && <p className="snl-address">{f.address}</p>}
          </div>
        )}
        {f.message && <p className="snl-message">{f.message}</p>}
      </div>
    </div>
  );
}
