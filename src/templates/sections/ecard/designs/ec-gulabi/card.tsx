/* Gulabi: a rose-gold hand mirror. The couple is in the glass, the date is engraved on the handle. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit beside the handle at full size. */
const ROOM = { en: 7.1, gu: 5.4, hi: 4.9 };

export function GulabiCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), ""); // both names keep one size
  const when = [f.date?.weekday, f.time && s.onwards(f.time)].filter(Boolean).join(", ");
  const full = f.message.length + f.venue.length + f.address.length + f.firstParents.length + f.secondParents.length > 250;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glb-scene" src="/templates/ecard/ec-gulabi/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />

      {f.photos[0] ? (
        <div className="glb-glass">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="glb-photo" src={f.photos[0]} alt="" width={800} height={900} loading="eager" />
        </div>
      ) : (
        <p className="glb-initials" aria-hidden="true">
          <span>{f.initials[0]}</span>
          <span>{f.initials[1]}</span>
        </p>
      )}

      {f.date && (
        <p className="glb-date">
          <strong>{f.date.day}</strong>
          <span style={fit(f.date.month, locale === "en" ? 8 : 6)}>{f.date.month}</span>
          <span>{f.date.year}</span>
        </p>
      )}

      <div className="glb-text" data-full={full || undefined}>
        <div className="glb-top">
          <i className="glb-handle" aria-hidden="true" />
          {f.hosts && <p className="glb-hosts">{f.hosts}</p>}
          {f.hosts && <p className="glb-invite">{s.inviteLine}</p>}
          <p className="glb-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
          {people.map((p, i) => (
            <div key={i} className="glb-person">
              <h2 className="glb-name" style={fit(longest, ROOM[locale])}>{i === 1 && <span className="glb-amp">&amp;</span>}{p.name}</h2>
              {p.parents && <p className="glb-parents">{p.parents}</p>}
            </div>
          ))}
        </div>
        <div className="glb-facts">
          {f.message && <p className="glb-message">{f.message}</p>}
          {when && <p className="glb-when">{when}</p>}
          {f.venue && <p className="glb-venue">{f.venue}</p>}
          {f.address && <p className="glb-address">{f.address}</p>}
        </div>
      </div>
    </>
  );
}
