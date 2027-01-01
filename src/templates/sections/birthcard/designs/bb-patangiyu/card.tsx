/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Paper butterflies rise from a garden in an S. The baby stands in its upper curve, the family and the party in the lower one. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const low = f.message || kin.length > 0 || e;
  const born = f.born && <p className="ptg-born"><span>{s.born}</span> <b>{f.born.long}</b></p>;
  // a lot to print: smaller type, one-line headline
  const dense = [f.message, f.parents, f.grandparents, e?.venue, e?.address].join("").length > 220;
  return (
    <div className="ptg" lang={locale} data-long={dense ? "" : undefined} data-full={f.grandparents && e ? "" : undefined} data-up={f.blessing ? "" : undefined} data-bare={low ? undefined : ""}>
      <img className="ptg-art" src="/templates/birthcard/bb-patangiyu/garden.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ptg-up">
        {f.blessing && <p className="ptg-bless">{f.blessing}</p>}
        <p className="ptg-kicker">{f.kicker}</p>
        <h1 className="ptg-name">{f.title}</h1>
        {low && born}
        {f.facts.length > 0 && <dl className="ptg-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
      </div>
      <div className="ptg-low">
        {!low && born}
        {f.message && <p className="ptg-msg">{f.message}</p>}
        {kin.length > 0 && <div className="ptg-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span><b>{v}</b></p>)}</div>}
        {e && (
          <section className="ptg-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p className="ptg-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && <i>, </i>}{e.address}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
