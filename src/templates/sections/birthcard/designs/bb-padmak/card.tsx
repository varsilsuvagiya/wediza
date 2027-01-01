/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-padmak";

/** Wild cherry in ink. The English title runs down the edge like a painter's inscription; Gujarati and Hindi, which are not written downwards, stand in two lines. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const dense = [f.parents, f.grandparents, f.message, e?.venue, e?.address].join("").length > 190;
  const full = Boolean(f.grandparents && e);
  const open = !e && !f.parents && !f.message;
  return (
    <div className="pdk" lang={locale} data-dense={dense ? "" : undefined} data-open={open ? "" : undefined} data-full={full || dense ? "" : undefined}>
      <img className="pdk-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      {!full && !dense && <img className="pdk-fall" src={`${ART}/petals.webp`} width={324} height={918} alt="" />}
      {f.blessing && <p className="pdk-bless">{f.blessing}</p>}
      <header className="pdk-head">
        <h1 className="pdk-title">{f.title}</h1>
        <div>
          <p className="pdk-kicker">{f.kicker}</p>
          <img className="pdk-seal" src={`${ART}/seal.webp`} width={220} height={220} alt="" />
        </div>
      </header>
      <div className="pdk-text">
        {f.born && <p className="pdk-born"><span>{s.born}</span> <b>{f.born.long}</b></p>}
        {f.facts.length > 0 && <ul className="pdk-facts">{f.facts.map((x) => <li key={x.key}><span>{x.label}</span> {x.value}</li>)}</ul>}
        {(f.parents || f.grandparents) && (
          <div className="pdk-kin">
            {f.parents && <p><span>{s.parents}</span>{f.parents}</p>}
            {f.grandparents && <p><span>{s.grandparents}</span>{f.grandparents}</p>}
          </div>
        )}
        {f.message && <p className="pdk-msg">{f.message}</p>}
        {e && (
          <section className="pdk-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
            {(e.venue || e.address) && <p>{e.venue}{e.venue && e.address && ", "}{e.address}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
