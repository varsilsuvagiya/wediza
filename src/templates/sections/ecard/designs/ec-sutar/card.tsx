import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Sutar: one cotton cord is stretched between the two names; the knot with the rings stands where the "&" would. */
export function SutarCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.first.length > f.second.length ? f.first : f.second, locale === "en" ? 7 : 5.5);
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  return (
    <div className="sut" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sut-art" src="/templates/ecard/ec-sutar/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="sut-above">
        {f.hosts && <p className="sut-hosts">{f.hosts}</p>}
        <p>{f.hosts ? s.inviteLine : s.togetherInvite}</p>
        <h2 className="sut-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</h2>
        <h1 className="sut-name" style={size}>{f.first}</h1>
        {f.firstParents && <p className="sut-parents">{f.firstParents}</p>}
      </div>
      <div className="sut-below">
        {f.second && <h1 className="sut-name" style={size}>{f.second}</h1>}
        {f.secondParents && <p className="sut-parents">{f.secondParents}</p>}
        {f.date && (
          <p className="sut-date">{f.date.day} {f.date.month} {f.date.year}<span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span></p>
        )}
        {f.venue && <p className="sut-venue">{f.venue}</p>}
        {f.address && <p className="sut-address">{f.address}</p>}
        {f.message && <p className="sut-message">{f.message}</p>}
      </div>
    </div>
  );
}
