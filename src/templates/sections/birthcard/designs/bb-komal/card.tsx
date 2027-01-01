/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Torn sheets of cotton paper like soft hills. The title is pressed into the sheet behind them; each hill carries one group of facts. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  // a lot to print: smaller type
  const dense = [f.message, f.parents, f.grandparents, e?.venue, e?.address].join("").length > 220;
  const cut = f.title.lastIndexOf(" ");
  const bare = !f.facts.length && !kin.length && !e;
  // without facts the birth date takes their hill
  const onHill = !f.facts.length;
  const born = f.born && <p className="kml-born"><span>{s.born}</span> <b>{f.born.long}</b></p>;
  return (
    <div className="kml" lang={locale} data-dense={dense ? "" : undefined} data-bare={bare ? "" : undefined}>
      <img className="kml-paper" src="/templates/birthcard/bb-komal/paper.webp" width={1080} height={2160} alt="" loading="eager" />
      {/* letters pressed into the sheet: a dark inner edge on the side away from the light, a lit rim on the other */}
      <svg width="0" height="0" aria-hidden>
        <filter id="kml-press" x="-5%" y="-5%" width="110%" height="115%">
          <feOffset in="SourceAlpha" dx="1.6" dy="-1.8" result="o" /><feGaussianBlur in="o" stdDeviation="1" result="b" />
          <feComposite in="SourceAlpha" in2="b" operator="out" result="i" /><feFlood floodColor="#2c130b" floodOpacity="0.8" /><feComposite in2="i" operator="in" result="d" />
          <feOffset in="SourceAlpha" dx="1.3" dy="-1.3" result="r" /><feGaussianBlur in="r" stdDeviation="0.5" result="r2" /><feFlood floodColor="#ffffff" floodOpacity="0.95" /><feComposite in2="r2" operator="in" result="w" />
          <feMerge><feMergeNode in="w" /><feMergeNode in="SourceGraphic" /><feMergeNode in="d" /></feMerge>
        </filter>
      </svg>
      <div className="kml-sky">
        {f.blessing && <p className="kml-bless">{f.blessing}</p>}
        <p className="kml-kicker">{f.kicker}</p>
        <h1 className="kml-title">{f.title.slice(0, cut)}<br />{f.title.slice(cut + 1)}</h1>
        {!onHill && born}
        {f.message && <p className="kml-msg">{f.message}</p>}
      </div>
      {onHill && born}
      {f.facts.length > 0 && <dl className="kml-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
      {kin.length > 0 && <div className="kml-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span><b>{v}</b></p>)}</div>}
      {e && (
        <section className="kml-party">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p className="kml-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
          {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
        </section>
      )}
    </div>
  );
}
