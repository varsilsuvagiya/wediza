import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Jheel: the couple in the evening sky, the date inside the heart the swans have drawn, the place carved on the marble sill. */
export function JheelCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.first.length > f.second.length ? f.first : f.second, locale === "en" ? 8 : 6);
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  return (
    <div className="jhl" lang={locale} data-fill={words > 260 ? "full" : "easy"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jhl-art" src="/templates/ecard/ec-jheel/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="jhl-sky">
        <p className="jhl-hosts">{f.hosts ? <>{f.hosts} {s.inviteLine}</> : s.togetherInvite}</p>
        <h2 className="jhl-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</h2>
        <h1 className="jhl-names" style={size}>
          <span>{f.first}{f.second && <i aria-hidden="true"> &amp;</i>}</span>
          {f.second && <span>{f.second}</span>}
        </h1>
        {f.firstParents && <p>{f.firstParents}</p>}
        {f.secondParents && <p>{f.secondParents}</p>}
      </div>
      {f.date && (
        <p className="jhl-date">
          <b style={fit(`${f.date.day} ${f.date.month}`, 11)}>{f.date.day} {f.date.month}</b>
          <b className="jhl-year">{f.date.year}</b>
          <span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span>
        </p>
      )}
      <div className="jhl-sill">
        {f.venue && <p className="jhl-venue">{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
        {f.message && <p className="jhl-message">{f.message}</p>}
        {!f.venue && !f.message && <p className="jhl-venue">{s.youAreInvited}</p>}
      </div>
    </div>
  );
}
