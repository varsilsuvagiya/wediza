import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const chars = (...parts: string[]) => parts.join("").length;

/** Locket: an opened silver locket. Left half: the couple's photo (or the first initial). Right half: engraved initials. */
export function LocketCard({ f, s, locale }: CardDesignProps) {
  const [a, b] = f.initials;
  const photo = f.photos[0];
  const words = chars(f.firstParents, f.secondParents, f.venue, f.address, f.message);
  // Short names stand side by side, each under its half of the locket; long ones are stacked to stay large.
  const wide = Math.max(f.first.length, f.second.length) > 10;
  const room = locale === "en" ? (wide ? 12 : 6.3) : wide ? 8 : 3.6;
  const name = (text: string, parents: string) => (
    <div>
      <h1 className="lkt-name" style={fit(text, room)}>{text}</h1>
      {parents && <p className="lkt-parents">{parents}</p>}
    </div>
  );
  return (
    <div className="lkt" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"} data-wide={wide || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lkt-art" src="/templates/ecard/ec-locket/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      {photo ? (
        <div className="lkt-half lkt-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" width={340} height={466} loading="eager" />
        </div>
      ) : (
        <p className="lkt-half lkt-letter" aria-hidden="true"><span>{a}</span></p>
      )}
      <p className={photo && b ? "lkt-half lkt-right lkt-letter lkt-pair" : "lkt-half lkt-right lkt-letter"} aria-hidden="true">
        {photo && b ? <><span>{a}</span><small>&amp;</small><span>{b}</span></> : <span>{b || a}</span>}
      </p>

      <div className="lkt-text">
        <div className="lkt-couple">
          {name(f.first, f.firstParents)}
          {f.second && <><p className="lkt-and">&amp;</p>{name(f.second, f.secondParents)}</>}
        </div>
        <div>
          <p className="lkt-invite">{f.hosts ? <><span>{f.hosts}</span> {s.inviteLine}</> : s.togetherInvite}</p>
          <h2 className="lkt-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</h2>
        </div>
        {f.date && (
          <div className="lkt-when">
            <p className="lkt-date">{f.date.day} {f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="lkt-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="lkt-message">{f.message}</p>}
      </div>
    </div>
  );
}
