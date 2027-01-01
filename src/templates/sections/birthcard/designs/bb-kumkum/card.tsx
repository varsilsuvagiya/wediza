/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Red powder footprints come in over the brass threshold. The news is at the top, the family (elders first) and the party beside the trail. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.grandparents, f.grandparents], [s.parents, f.parents]].filter(([, v]) => v);
  // a lot to print: smaller type
  const dense = [f.message, f.parents, f.grandparents, e?.venue, e?.address].join("").length > 220;
  // only the birth date is known
  const solo = !f.facts.length && !f.message && !kin.length && !e;
  const born = f.born && <p className="kku-born"><span>{s.born}</span> <b>{f.born.long}</b></p>;
  return (
    <div className="kku" lang={locale} data-dense={dense ? "" : undefined} data-bare={!f.facts.length && !f.message ? "" : undefined} data-solo={solo ? "" : undefined}>
      <img className="kku-floor" src="/templates/birthcard/bb-kumkum/floor.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="kku-top">
        {f.blessing && <p className="kku-bless">{f.blessing}</p>}
        <p className="kku-kicker">{f.kicker}</p>
        <h1 className="kku-title">{f.title}</h1>
        {!solo && born}
        {f.facts.length > 0 && <dl className="kku-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
        {f.message && <p className="kku-msg">{f.message}</p>}
      </div>
      {solo && <div className="kku-side">{born}</div>}
      {(kin.length > 0 || e) && (
        <div className="kku-side">
          {kin.map(([k, v]) => <p key={k} className="kku-kin"><span>{k}</span><b>{v}</b></p>)}
          {e && (
            <section className="kku-party">
              <h2>{e.title}</h2>
              {(e.date || e.time) && <p className="kku-when">{e.date && <b>{e.date.day} {e.date.month}</b>}{e.date && e.time && ", "}{e.time}</p>}
              {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && <i>, </i>}{e.address}</p>}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
