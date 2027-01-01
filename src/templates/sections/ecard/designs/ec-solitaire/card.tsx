import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit beside the margin at full name size. */
const ROOM = { en: 8.6, gu: 7.4, hi: 7 };

/** One gold wire runs through the card: it bends into the "&" between the names, then into the stone and the ring that holds the date. */
export function SolitaireCard({ f, s, locale }: CardDesignProps) {
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const when = f.date ? [f.date.weekday, f.time].filter(Boolean).join(", ") : f.time;
  const full = f.venue.length + f.address.length > 75;
  return (
    <div className="slt">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="slt-scene" src="/templates/ecard/ec-solitaire/scene.webp" alt="" width={1200} height={2400} loading="eager" fetchPriority="high" />
      <div className="slt-first" style={fit(longest, ROOM[locale])}>
        <p className="slt-invite">{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : <b>{s.youAreInvited}</b>}</p>
        <p className="slt-ceremony" style={fit(f.ceremony, locale === "en" ? 20 : 16)}>{f.ceremony}</p>
        <h2>{f.first}</h2>
        {f.firstParents && <p className="slt-parents">{f.firstParents}</p>}
      </div>
      <div className="slt-second" style={fit(longest, ROOM[locale])}>
        {f.second && <h2>{f.second}</h2>}
        {f.secondParents && <p className="slt-parents">{f.secondParents}</p>}
      </div>
      <div className="slt-ring" data-full={full || undefined}>
        {f.date && <p className="slt-date"><strong>{f.date.day}</strong><span>{f.date.month}<br />{f.date.year}</span></p>}
        {when && <p className="slt-when">{when}</p>}
        {f.venue && <p className="slt-venue">{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
      </div>
      {f.message && <p className="slt-message" data-full={f.message.length > 110 || undefined}>{f.message}</p>}
    </div>
  );
}
