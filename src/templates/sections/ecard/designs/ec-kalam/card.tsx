import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Kalam: the couple is the heart of one large kalamkari flower; its stem runs down the right, the words stand on its left. */
export function KalamCard({ f, s, locale }: CardDesignProps) {
  const photo = f.photos[0];
  const [a, b] = f.initials;
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message, f.hosts].join("").length;
  const name = (text: string, parents: string, joined: boolean) => (
    <div className="klm-person">
      <h1 className="klm-name" style={fit(text, (locale === "en" ? 9.2 : 6.6) - (joined ? 1.2 : 0))}>{joined && <span className="klm-and">&amp; </span>}{text}</h1>
      {parents && <p className="klm-parents">{parents}</p>}
    </div>
  );
  return (
    <div className="klm" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="klm-art" src="/templates/ecard/ec-kalam/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="klm-heart" data-photo={photo ? "" : undefined} aria-hidden="true">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" width={530} height={530} loading="eager" />
        ) : (
          <p><span>{a}</span>{b && <><small>&amp;</small><span>{b}</span></>}</p>
        )}
      </div>

      <div className="klm-text">
        <div>
          {name(f.first, f.firstParents, false)}
          {f.second && name(f.second, f.secondParents, true)}
        </div>
        <div>
          <p className="klm-invite">{f.hosts ? <>{f.hosts} {s.inviteLine}</> : s.togetherInvite}</p>
          <h2 className="klm-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</h2>
        </div>
        {f.date && (
          <div className="klm-when">
            <p className="klm-day">{f.date.day}</p>
            <p><b>{f.date.month} {f.date.year}</b><br />{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="klm-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="klm-message">{f.message}</p>}
      </div>
    </div>
  );
}
