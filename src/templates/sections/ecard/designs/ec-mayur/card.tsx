import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit beside the train at full name size. */
const ROOM = { en: 9.4, gu: 7.6, hi: 7.4 };

/** The peacock looks at the invitation; names and facts are ranged against his train, which runs on round the foot of the card. */
export function MayurCard({ f, s, locale }: CardDesignProps) {
  const people = [{ name: f.first, parents: f.firstParents }, { name: f.second, parents: f.secondParents }].filter((p) => p.name);
  const lines = people.map((p, i) => p.name + (i === 0 && people.length > 1 ? " &" : ""));
  const longest = lines.reduce((a, n) => (n.length > a.length ? n : a), "");
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const full = f.message.length + f.venue.length + f.address.length + f.firstParents.length + f.secondParents.length > 210;
  return (
    <div className="myr" data-full={full || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="myr-scene" src="/templates/ecard/ec-mayur/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <header className="myr-top">
        {f.hosts ? <><p><b>{f.hosts}</b></p><p>{s.inviteLine}</p></> : <p>{s.youAreInvited}</p>}
        <p className="myr-ceremony" style={fit(f.ceremony.split(" ").reduce((a, w) => (w.length > a.length ? w : a), ""), 9)}>{f.ceremony}</p>
      </header>
      <div className="myr-body">
        <div className="myr-couple" style={fit(longest, ROOM[locale])}>
          {people.map((p, i) => (
            <div key={i}>
              <h2>{p.name}{i === 0 && people.length > 1 && <i> &amp;</i>}</h2>
              {p.parents && <p>{p.parents}</p>}
            </div>
          ))}
        </div>
        {f.message && <p className="myr-message">{f.message}</p>}
        {(f.date || when) && (
          <div>
            {f.date && <p className="myr-key">{f.date.day} {f.date.month} {f.date.year}</p>}
            {when && <p>{when}</p>}
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="myr-key">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
