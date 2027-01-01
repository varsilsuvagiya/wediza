import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit in the name column (66cqw) at full size. */
const ROOM = { en: 7, gu: 5.3, hi: 4.5 };

/** An embroidered spray runs down the left edge; its two thread ends close into the ring that holds the date. */
export function ReshamCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.map((p, i) => (i ? "& " : "") + p.name).reduce((a, n) => (n.length > a.length ? n : a), "");
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="rsm" data-full={full || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="rsm-scene" src="/templates/ecard/ec-resham/scene.webp" alt="" width={1200} height={2400} loading="eager" fetchPriority="high" />
      <div className="rsm-top" style={fit(longest, ROOM[locale])}>
        <p>{f.hosts || s.youAreInvited}</p>
        {f.hosts && <p className="rsm-quiet">{s.inviteLine}</p>}
        <p className="rsm-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        {people.map((p, i) => (
          <div key={i} className="rsm-person">
            <h2 className="rsm-name">{i === 1 && <span>&amp;</span>}{p.name}</h2>
            {p.parents && <p className="rsm-quiet">{p.parents}</p>}
          </div>
        ))}
      </div>
      {f.date && (
        <p className="rsm-date">
          <strong>{f.date.day}</strong>
          <span style={fit(f.date.month, 9)}>{f.date.month}</span>
          <span>{f.date.year}</span>
        </p>
      )}
      <div className="rsm-place">
        {when && <p className="rsm-when">{when}</p>}
        {(f.venue || !f.address) && <p className="rsm-venue">{f.venue || s.saveTheDate}</p>}
        {f.address && <p className="rsm-quiet">{f.address}</p>}
      </div>
      {f.message && <p className="rsm-message">{f.message}</p>}
    </div>
  );
}
