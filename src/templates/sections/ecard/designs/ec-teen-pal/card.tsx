/* Teen Pal ("three moments"): a contact sheet. Photos and facts alternate as frames of three film strips. */
import type { ReactNode } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/ecard/ec-teen-pal";
/** Letters of a name that fit across the card at full size. */
const ROOM = { en: 11.6, gu: 8.6, hi: 8 };

export function TeenPalCard({ f, s, locale }: CardDesignProps) {
  const people = [
    { name: f.first, parents: f.firstParents },
    { name: f.second, parents: f.secondParents },
  ].filter((p) => p.name);
  const longest = people.reduce((a, p) => (p.name.length > a.length ? p.name : a), ""); // both names keep one size
  const [a, b] = f.initials;
  const both = <>{a}{b && <i>&amp;</i>}{b}</>;
  // Frames without a photo carry the couple's letters, so a strip is never empty.
  const letters: ReactNode[] = [[a, <i key="and">&amp;</i>, b], [null, a, b], [null, null, both]][Math.min(f.photos.length, 2)];
  const full = f.message.length + f.address.length + f.firstParents.length + f.secondParents.length > 220;
  const facts = [
    f.date && (
      <p className="tpl-date">
        <strong>{f.date.day}</strong>
        <span>
          <b style={fit(f.date.month, locale === "en" ? 8 : 5)}>{f.date.month}</b>
          <b>{f.date.year}</b>
          <small>{f.date.weekday}</small>
        </span>
      </p>
    ),
    <p key="what" className="tpl-what">
      <b style={fit(f.ceremony, 26)}>{f.ceremony}</b>
      {f.time && <small>{s.onwards(f.time)}</small>}
    </p>,
    f.venue ? (
      <p className="tpl-where">
        <small>{s.venue}</small>
        <b style={fit(f.venue, 24)}>{f.venue}</b>
      </p>
    ) : (
      <p className="tpl-what"><b style={fit(s.youAreInvited, 26)}>{s.youAreInvited}</b></p>
    ),
  ];
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tpl-art tpl-scene" src={`${ART}/scene.webp`} alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <header className="tpl-head" data-full={full || undefined}>
        {f.hosts && <p className="tpl-hosts"><b>{f.hosts}</b> {s.inviteLine}</p>}
        {people.map((p, i) => (
          <div key={i} className="tpl-person">
            <h2 className="tpl-name" style={fit(longest, ROOM[locale])}>{i === 1 && <span>&amp;</span>}{p.name}</h2>
            {p.parents && <p className="tpl-parents">{p.parents}</p>}
          </div>
        ))}
      </header>
      {facts.map((fact, i) => (
        <div key={i} className="tpl-strip" data-row={i + 1}>
          <div className="tpl-frame tpl-pic">
            {f.photos[i] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.photos[i]} alt="" width={720} height={480} loading="eager" />
            ) : (
              <p className="tpl-letter" aria-hidden="true">{letters[i]}</p>
            )}
          </div>
          <div className="tpl-frame tpl-fact">{fact}</div>
        </div>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tpl-art" src={`${ART}/marks.webp`} alt="" width={1080} height={2160} loading="eager" />
      <footer className="tpl-foot" data-full={full || undefined}>
        {f.address && <p className="tpl-address">{f.address}</p>}
        {f.message && <p className="tpl-message">{f.message}</p>}
      </footer>
    </>
  );
}
