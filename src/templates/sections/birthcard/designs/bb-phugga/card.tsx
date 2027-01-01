/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Four of the nine balloons carry the birth date and the facts; a balloon without a fact is simply a balloon. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const long = `${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190;
  return (
    <div className="phg" lang={locale} data-long={long ? "" : undefined} data-full={f.grandparents ? "" : undefined} data-short={!f.message && !f.parents && !e ? "" : undefined}>
      <img className="phg-scene" src="/templates/birthcard/bb-phugga/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.born && (
        <p className="phg-on phg-born"><span>{s.born}</span> <b>{f.born.day}</b> <span>{f.born.month}</span> <span>{f.born.year}</span></p>
      )}
      {f.facts.map((x, i) => <p key={x.key} className="phg-on" data-at={i}><b style={fit(x.value, 7)}>{x.value}</b> <span>{x.label}</span></p>)}
      <div className="phg-news">
        {f.blessing && <p className="phg-bless">{f.blessing}</p>}
        <p className="phg-kicker">{f.kicker}</p>
        <h1 className="phg-title">{f.title}</h1>
        {f.message && <p className="phg-msg">{f.message}</p>}
        {f.parents && <p className="phg-kin"><span>{s.parents}</span><b>{f.parents}</b></p>}
        {f.grandparents && <p className="phg-kin"><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
      </div>
      {e && (
        <div className="phg-party">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
          {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
        </div>
      )}
    </div>
  );
}
