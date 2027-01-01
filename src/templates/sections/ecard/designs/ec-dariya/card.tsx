import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit on the hull at full name size. */
const ROOM = { en: 8, gu: 7.2, hi: 7 };

/** Plank seams of the painted hull (from ec-dariya.scene.js, card x and y in cqw): they run over the lettering too. */
const SEAMS = "M22 126.8 28 127.5 34 128 46 128.7 58 128.8 100 128.5M22 122.3 28 123.2 34 123.8 40 124.3 52 124.8 76 124.8 100 124.5M22 117.8 28 118.8 34 119.6 40 120.2 52 120.8 76 120.7 100 120.4M22 113.3 28 114.5 34 115.4 40 116.1 52 116.8 70 116.8 100 116.3M22 108.9 28 110.2 34 111.2 40 112 52 112.7 70 112.8 100 112.2M22 104.4 28 105.8 34 107 40 107.9 52 108.7 70 108.7 100 108.1";

/** A painted boat at sunset: the invitation in the sky beside the sail, the names on the hull, the facts on the water. */
export function DariyaCard({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const second = names[1] ? `& ${names[1]}` : "";
  const longest = second.length > (names[0] ?? "").length ? second : names[0] ?? "";
  const parents = [f.firstParents, f.secondParents].filter(Boolean);
  const when = f.date ? [f.date.weekday, f.time].filter(Boolean).join(", ") : f.time;
  const full = f.hosts.length + f.message.length > 130;
  const fullSea = parents.join("").length + f.venue.length + f.address.length > 130;
  return (
    <div className="dry">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="dry-scene" src="/templates/ecard/ec-dariya/scene.webp" alt="" width={1200} height={2400} loading="eager" fetchPriority="high" />
      <header className="dry-sky" data-full={full || undefined}>
        <i className="dry-sail" aria-hidden="true" />
        <p className="dry-hosts">{f.hosts || s.youAreInvited}</p>
        {f.hosts && <p>{s.inviteLine}</p>}
        <p className="dry-ceremony" style={fit(f.ceremony, locale === "en" ? 15 : 12)}>{f.ceremony}</p>
        {f.message && <p className="dry-message">{f.message}</p>}
      </header>
      <h2 className="dry-hull" style={fit(longest, ROOM[locale])}>
        <span>{names[0]}</span>
        {names[1] && <span className="dry-second"><small>&amp;</small> {names[1]}</span>}
      </h2>
      <svg className="dry-seams" viewBox="0 0 100 200" aria-hidden="true"><path d={SEAMS} /></svg>
      <div className="dry-sea" data-full={fullSea || undefined}>
        {parents.length > 0 && <div className="dry-parents">{parents.map((p, i) => <p key={i}>{p}</p>)}</div>}
        <div className="dry-facts">
          {(f.date || when) && (
            <div className="dry-date">
              {f.date && <p><strong>{f.date.day}</strong><span>{f.date.month}<br />{f.date.year}</span></p>}
              {when && <p className="dry-when">{when}</p>}
            </div>
          )}
          {(f.venue || f.address) && (
            <div className="dry-place">
              {f.venue && <p className="dry-venue">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
