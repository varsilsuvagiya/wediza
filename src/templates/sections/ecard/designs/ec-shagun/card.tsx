import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/**
 * Shagun: what a family brings to an engagement, laid out on marigold silk. Each name is written on its own shagun
 * envelope, with the parents who send it; the invitation stands in the gota arch above, date and place over the thali.
 */
export function ShagunCard({ f, s, locale }: CardDesignProps) {
  const indic = locale !== "en";
  const size = fit(f.first.length > f.second.length ? f.first : f.second, indic ? 6 : 7.4);
  const words = [f.firstParents, f.secondParents, f.message].join("").length;
  const envelope = (side: string, name: string, parents: string) => (
    <div className={`shn-env shn-${side}`}>
      <h1 style={size}>{name}</h1>
      {parents && <p>{parents}</p>}
    </div>
  );
  return (
    <div className="shn" lang={locale} data-fill={words > 210 ? "full" : words ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="shn-art" src="/templates/ecard/ec-shagun/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="shn-call">
        <p className="shn-hosts">{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.togetherInvite}</p>
        <h2 style={fit(f.ceremony, 16)}>{f.ceremony}</h2>
        {f.message && <p className="shn-message">{f.message}</p>}
      </div>
      {envelope("a", f.first, f.firstParents)}
      {envelope("b", f.second, f.secondParents)}
      <div className="shn-facts">
        {f.date && <p className="shn-date"><strong>{f.date.day} {f.date.month} {f.date.year}</strong> <span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span></p>}
        {(f.venue || f.address) && <p><b>{f.venue}</b> <span>{f.address}</span></p>}
      </div>
    </div>
  );
}
