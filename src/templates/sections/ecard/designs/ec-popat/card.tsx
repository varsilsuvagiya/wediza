import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of a name that fit in half of the card, and in its full width, at full size. */
const HALF = { en: 6.2, gu: 4.2, hi: 4.2 };
const WHOLE = { en: 11.5, gu: 9.4, hi: 9.4 };

/** Each name stands above its own parakeet; the ring the two birds hold is the frame of the date. */
export function PopatCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), "");
  // side by side while the names stay large, one under the other when they are long
  const stacked = Number(fit(longest, HALF[locale])["--fit"]) < 0.74;
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const full = f.message.length + f.venue.length + f.address.length > 190;
  return (
    <div className="ppt">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ppt-scene" src="/templates/ecard/ec-popat/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="ppt-body" data-full={full || undefined}>
        <header>
          <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
          <p className="ppt-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
        </header>
        <div className="ppt-names" data-stacked={stacked || undefined} data-short={(locale === "en" && longest.length < 5) || undefined} style={fit(longest, stacked ? WHOLE[locale] : HALF[locale])}>
          {people.map((p, i) => <h2 key={i} className={`ppt-n${i}`}>{p.name}</h2>)}
          {people.length > 1 && <span aria-hidden="true">&amp;</span>}
          {people.map((p, i) => p.parents && <p key={i} className={`ppt-p${i}`}>{p.parents}</p>)}
        </div>
        {f.message && <p className="ppt-message">{f.message}</p>}
        {(when || f.venue || f.address) && (
          <div>
            {when && <p className="ppt-when">{when}</p>}
            {f.venue && <p className="ppt-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
      <div className="ppt-ring">
        {f.date
          ? <p><strong>{f.date.day}</strong><span>{f.date.month}</span><span>{f.date.year}</span></p>
          : <p className="ppt-initials">{f.initials.filter(Boolean).join(" ")}</p>}
      </div>
    </div>
  );
}
