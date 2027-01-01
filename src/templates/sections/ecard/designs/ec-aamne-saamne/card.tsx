/* Aamne Saamne: one family enters from the left, the other from the right, and their silks meet in one ring.
   The text follows the cloth: first name on the left, second on the right, date and place facing each other below. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit on one line at full size, per script. */
const ROOM = { en: 7.5, gu: 6.2, hi: 5.6 };

export function AamneSaamneCard({ f, s, locale }: CardDesignProps) {
  const size = fit(f.first.length > f.second.length ? f.first : f.second, ROOM[locale]); // both names keep one size
  return (
    <div className="asm" style={size}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="asm-scene" src="/templates/ecard/ec-aamne-saamne/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="asm-one">
        {f.hosts && <p className="asm-hosts">{f.hosts}</p>}
        <p className="asm-invite">{f.hosts ? s.inviteLine : s.youAreInvited}</p>
        <p className="asm-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        <h2 className="asm-name">{f.first}</h2>
        {f.firstParents && <p className="asm-parents">{f.firstParents}</p>}
      </div>
      <div className="asm-two" data-full={f.message.length + f.venue.length + f.address.length > 170 || undefined}>
        <h2 className="asm-name">{f.second}</h2>
        {f.secondParents && <p className="asm-parents">{f.secondParents}</p>}
        {f.message && <p className="asm-message">{f.message}</p>}
        <div className="asm-facts">
          {f.date && (
            <div className="asm-date">
              <strong>{f.date.day}</strong>
              <span>{f.date.month} {f.date.year}</span>
              <span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span>
            </div>
          )}
          {(f.venue || f.address) && (
            <div className="asm-place">
              {f.venue && <strong style={fit(f.venue, 24)}>{f.venue}</strong>}
              {f.address && <span>{f.address}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
