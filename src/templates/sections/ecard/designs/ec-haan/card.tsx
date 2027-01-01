import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** The word yes three times as painted block letters; the facts are written on luggage tags tied to it. */
export function HaanCard({ f, s, locale }: CardDesignProps) {
  const people = [[f.first, f.firstParents], [f.second, f.secondParents]].filter(([name]) => name);
  const longest = people.reduce((a, [name]) => (name.length > a.length ? name : a), "");
  const fullNames = people.some(([, parents]) => parents.length > 36);
  const place = [f.venue, f.address].filter(Boolean);
  return (
    <div className="haan">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="haan-scene" src="/templates/ecard/ec-haan/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="haan-tag haan-names" data-full={fullNames || undefined}>
        <h2 style={fit(longest, locale === "en" ? 9 : 8)}>
          {people.map(([name, parents], i) => (
            <span key={i}>
              <b>{i > 0 && <i>&amp; </i>}{name}</b>
              {parents && <small>{parents}</small>}
            </span>
          ))}
        </h2>
      </div>
      <div className="haan-tag haan-date">
        <p className="haan-ceremony" style={fit(f.ceremony, 14)}>{f.ceremony}</p>
        {f.date && <p className="haan-day">{f.date.day}</p>}
        {f.date && <p className="haan-month">{f.date.month} {f.date.year}</p>}
        {(f.date || f.time) && <p>{[f.date?.weekday, f.time].filter(Boolean).join(", ")}</p>}
      </div>
      <div className="haan-tag haan-place" data-full={place.join("").length > 70 || undefined}>
        {place.length > 0 ? (
          <>
            <p className="haan-label">{s.venue}</p>
            {f.venue && <p className="haan-venue" style={fit(f.venue, 34)}>{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </>
        ) : (
          <p className="haan-venue" style={fit(s.saveTheDate, 30)}>{s.saveTheDate}</p>
        )}
      </div>
      <div className="haan-foot" data-full={f.hosts.length + f.message.length > 130 || undefined}>
        <p className="haan-hosts">{f.hosts || s.youAreInvited}</p>
        {f.message && <p>{f.message}</p>}
      </div>
    </div>
  );
}
