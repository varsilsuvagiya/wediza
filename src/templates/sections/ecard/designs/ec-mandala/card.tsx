import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const count = (...parts: string[]) => parts.join("").length;

/** Rajat Mandala: two kundan half mandalas, the words in the clear silk between their rims. */
export function RajatMandalaCard({ f, s, locale }: CardDesignProps) {
  // Long families, venue and message share one space: the more there is to say, the tighter it is set.
  const words = count(f.hosts, f.message, f.firstParents, f.secondParents, f.venue, f.address);
  const fill = words > 330 ? "full" : words > 0 && words < 260 ? "easy" : words ? "busy" : "bare";
  return (
    <div className="rjm" lang={locale} data-fill={fill}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="rjm-art" src="/templates/ecard/ec-mandala/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="rjm-text">
        <header className="rjm-head">
          {f.hosts && <p className="rjm-hosts">{f.hosts}</p>}
          <p className="rjm-invite">{f.hosts ? s.inviteLine : s.togetherInvite}</p>
          <h2 className="rjm-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</h2>
        </header>

        <div className="rjm-couple">
          <h1 className="rjm-name" style={fit(f.first, 8)}>{f.first}</h1>
          {f.firstParents && <p className="rjm-parents">{f.firstParents}</p>}
          {f.second && (
            <>
              <p className="rjm-and" aria-label="&"><i /><span>&amp;</span><i /></p>
              <h1 className="rjm-name" style={fit(f.second, 8)}>{f.second}</h1>
              {f.secondParents && <p className="rjm-parents">{f.secondParents}</p>}
            </>
          )}
        </div>

        {f.date && (
          <div className="rjm-date">
            <p className="rjm-side">{f.date.weekday}{f.time && <span>{f.time}</span>}</p>
            <p className="rjm-day">{f.date.day}</p>
            <p className="rjm-side">{f.date.month}<span>{f.date.year}</span></p>
          </div>
        )}

        {(f.venue || f.address) && (
          <div className="rjm-place">
            {f.venue && <p className="rjm-venue" style={fit(f.venue, 26)}>{f.venue}</p>}
            {f.address && <p className="rjm-address">{f.address}</p>}
          </div>
        )}
        {f.message && <p className="rjm-message">{f.message}</p>}
      </div>
    </div>
  );
}
