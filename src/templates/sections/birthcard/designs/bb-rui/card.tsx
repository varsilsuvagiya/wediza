/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/birthcard/bb-rui";

/** A felt bear asleep on cotton: the birth above it, the weight on a wooden star, the party on the cloud in front. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, weight = f.facts.find((x) => x.key === "weight"), rest = f.facts.filter((x) => x !== weight);
  const long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  return (
    <div className="rui" lang={locale} data-long={long ? "" : undefined} data-both={f.parents && f.grandparents ? "" : undefined} data-open={!f.parents && !f.message && !f.grandparents ? "" : undefined}>
      <img className="rui-bg" src={`${ART}/scene.webp`} width={1080} height={2160} alt="" loading="eager" />
      <div className="rui-top">
        {f.blessing && <p className="rui-bless">{f.blessing}</p>}
        <p className="rui-kick">{f.kicker}</p>
        <h1 className="rui-name">{f.title}</h1>
        {f.born && <p className="rui-born"><span>{s.born}</span> <b>{f.born.day} {f.born.month} {f.born.year}</b></p>}
        {rest.length > 0 && <p className="rui-facts">{rest.map((x) => <span key={x.key}>{x.label} <b>{x.value}</b></span>)}</p>}
        {f.message && <p className="rui-note">{f.message}</p>}
        {(f.parents || f.grandparents) && (
          <div className="rui-kin">
            {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
            {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
          </div>
        )}
      </div>
      {weight && (
        <div className="rui-star">
          <img src={`${ART}/star.webp`} width={400} height={400} alt="" />
          <p><span>{weight.label}</span><b style={fit(weight.value, 7)}>{weight.value}</b></p>
        </div>
      )}
      {e && (
        <section className="rui-party">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
          {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && <br />}{e.address}</p>}
        </section>
      )}
    </div>
  );
}
