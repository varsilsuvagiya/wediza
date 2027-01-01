/* Gulab Bagh: a garden gate grown over with roses (scripts/render/ecard/ec-gulab-bagh.mjs). The occasion stands in the
   evening sky inside the arch; below, the two names come in from either side, like the two people on the path. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit at full size. Both names share the size of the longer one. */
const ROOM = { en: 8.2, gu: 5.6, hi: 5 };

export function GulabBaghCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), "");
  const words = [f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length;
  return (
    <div className={`gbg${locale === "en" ? "" : " gbg-indic"}${words > 230 ? " gbg-dense" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="gbg-art" src="/templates/ecard/ec-gulab-bagh/scene.webp" alt="" width={1200} height={2400} loading="eager" fetchPriority="high" />
      <header className="gbg-sky">
        {f.hosts && <p className="gbg-hosts" style={fit(f.hosts, 24)}>{f.hosts}</p>}
        <p className="gbg-invite">{f.hosts ? s.inviteLine : s.youAreInvited}</p>
        <p className="gbg-ceremony" style={fit(f.ceremony, locale === "en" ? 14 : 10)}>{f.ceremony}</p>
      </header>
      <div className="gbg-words">
        <div className="gbg-couple" style={fit(longest, ROOM[locale])}>
          {people.map((p, i) => (
            <div key={i} className="gbg-person">
              <h2 className="gbg-name">{i === 1 && <span className="gbg-amp">&amp;</span>}{p.name}</h2>
              {p.parents && <p className="gbg-parents">{p.parents}</p>}
            </div>
          ))}
        </div>
        {f.message && <p className="gbg-message">{f.message}</p>}
        <div className="gbg-facts">
          {f.date && (
            <div className="gbg-when">
              <b className="gbg-day">{f.date.day}</b>
              <p>{f.date.month} {f.date.year}<br />{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
            </div>
          )}
          {(f.venue || f.address) && (
            <div className="gbg-where">
              {f.venue && <p className="gbg-venue">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
