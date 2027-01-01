import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit in the text width at full name size. */
const ROOM = { en: 8.2, gu: 7.2, hi: 6.4 };

/** Jars of fireflies hang from a jasmine vine; everything is said from one left edge in the dusk below them. */
export function JugnuCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p, i) => ((i ? "& " : "") + p.name).length > a.length ? (i ? "& " : "") + p.name : a, "");
  const when = f.date ? [f.date.weekday, f.time].filter(Boolean).join(", ") : f.time;
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="jgn">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jgn-scene" src="/templates/ecard/ec-jugnu/scene.webp" alt="" width={1200} height={2400} loading="eager" fetchPriority="high" />
      <i className="jgn-glow" aria-hidden="true" />
      <header className="jgn-invite">
        {f.hosts ? <p>{f.hosts}</p> : <p>{s.youAreInvited}</p>}
        {f.hosts && <p className="jgn-quiet">{s.inviteLine}</p>}
        <p className="jgn-ceremony" style={fit(f.ceremony, locale === "en" ? 13 : 11)}>{f.ceremony}</p>
      </header>
      <div className="jgn-body" data-full={full || undefined} style={fit(longest, ROOM[locale])}>
        {people.map((p, i) => (
          <div key={i}>
            <h2 className="jgn-name">{i === 1 && <span>&amp;</span>}{p.name}</h2>
            {p.parents && <p className="jgn-quiet jgn-parents">{p.parents}</p>}
          </div>
        ))}
        {f.message && <p className="jgn-message">{f.message}</p>}
        <div className="jgn-facts">
          {f.date && (
            <p className="jgn-date">
              <strong>{f.date.day}</strong>
              <span>{f.date.month} {f.date.year}</span>
            </p>
          )}
          <div className="jgn-place">
            {when && <p>{when}</p>}
            {f.venue && <p className="jgn-venue">{f.venue}</p>}
            {f.address && <p className="jgn-quiet">{f.address}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
