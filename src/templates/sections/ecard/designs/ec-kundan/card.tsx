import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A kundan bangle larger than the card: the names lie inside its rim, the facts between the rim and the rose petals. */
export function KundanCard({ f, s, locale }: CardDesignProps) {
  const people = [[f.first, f.firstParents], [f.second, f.secondParents]].filter(([name]) => name);
  const longest = people.reduce((a, [name]) => (name.length > a.length ? name : a), "");
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const full = f.venue.length + f.address.length + f.message.length > 150;
  return (
    <div className="kdn">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kdn-scene" src="/templates/ecard/ec-kundan/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <header className="kdn-hosts">
        <p style={fit(f.hosts, 26)}>{f.hosts || s.youAreInvited}</p>
        {f.hosts && <p>{s.inviteLine}</p>}
      </header>
      <div className="kdn-rim" data-full={people.some(([, parents]) => parents.length > 42) || undefined}>
        <p className="kdn-ceremony" style={fit(f.ceremony, locale === "en" ? 16 : 14)}>{f.ceremony}</p>
        <h2 style={fit(longest, locale === "en" ? 7 : 6.4)}>
          {people.map(([name, parents], i) => (
            <span key={i}>
              <b>{i > 0 && <i>&amp; </i>}{name}</b>
              {parents && <small>{parents}</small>}
            </span>
          ))}
        </h2>
      </div>
      <div className="kdn-facts" data-full={full || undefined}>
        <div className="kdn-cols">
          {(f.date || when) && (
            <div>
              {f.date && <p className="kdn-lead">{f.date.day} {f.date.month} {f.date.year}</p>}
              {when && <p>{when}</p>}
            </div>
          )}
          {(f.venue || f.address) && (
            <div>
              {f.venue && <p className="kdn-lead">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
        {f.message && <p>{f.message}</p>}
      </div>
    </div>
  );
}
