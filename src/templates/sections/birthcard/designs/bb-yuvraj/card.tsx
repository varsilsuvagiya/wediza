/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** A state document: engraved crown on its cushion, the name, and the facts as one ruled row. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const short = !f.parents && !f.message && !e && f.facts.length === 0;
  return (
    <div className="yvr" lang={locale} data-long={`${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190 ? "" : undefined} data-short={short ? "" : undefined} data-full={f.grandparents && e ? "" : undefined}>
      <img className="yvr-frame" src="/templates/birthcard/bb-yuvraj/frame.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="yvr-bless">{f.blessing}</p>}
      <img className="yvr-crown" src="/templates/birthcard/bb-yuvraj/crown.webp" width={840} height={640} alt="" loading="eager" />
      <div className="yvr-text">
        <p className="yvr-kicker">{f.kicker}</p>
        <h1 className="yvr-name">{f.title}</h1>
        {f.born && <p className="yvr-born">{s.born} <b>{f.born.long}</b></p>}
        {f.message && <p className="yvr-msg">{f.message}</p>}
        {f.facts.length > 0 && (
          <dl className="yvr-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
        )}
        {(f.parents || f.grandparents) && (
          <div className="yvr-kin">
            {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
            {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
          </div>
        )}
        {e && (
          <div className="yvr-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
