import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of "First & Second" that fit on one line; longer pairs take two lines. */
const LINE = { en: 15, gu: 14, hi: 13.5 };
const ROOM = { en: 11, gu: 11, hi: 9.5 };

/** Two strings of bulbs divide the card: who invites above the first, the couple in its light, raat rani opening below the second. */
export function RaatRaniCard({ f, s, locale }: CardDesignProps) {
  const people = [{ name: f.first, parents: f.firstParents }, { name: f.second, parents: f.secondParents }].filter((p) => p.name);
  const both = people.map((p) => p.name).join(" & ");
  const oneLine = Array.from(both).length <= LINE[locale] + (locale === "en" ? 0 : 5);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), "");
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const parents = people.filter((p) => p.parents);
  const full = f.message.length + f.venue.length + f.address.length + f.firstParents.length + f.secondParents.length > 210;
  return (
    <div className="rrn" data-full={full || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="rrn-scene" src="/templates/ecard/ec-raat-rani/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <header className="rrn-top">
        <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
        <p className="rrn-ceremony" style={fit(f.ceremony, 22)}>{f.ceremony}</p>
      </header>
      <div className="rrn-body">
        <h2 className="rrn-names" data-two={!oneLine || undefined} style={oneLine ? fit(both, LINE[locale]) : fit(longest, ROOM[locale])}>
          {people.map((p, i) => <span key={i}>{i === 1 && <i>&amp; </i>}{p.name}{oneLine && i === 0 && people.length > 1 && " "}</span>)}
        </h2>
        {parents.length > 0 && <div className="rrn-parents">{parents.map((p, i) => <p key={i}>{p.parents}</p>)}</div>}
        {f.message && <p className="rrn-message">{f.message}</p>}
        <div className="rrn-facts">
          {(f.date || when) && (
            <div>
              {f.date && <p className="rrn-key rrn-date">{f.date.day} {f.date.month} {f.date.year}</p>}
              {when && <p>{when}</p>}
            </div>
          )}
          {(f.venue || f.address) && (
            <div>
              {f.venue && <p className="rrn-key">{f.venue}</p>}
              {f.address && <p>{f.address}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
