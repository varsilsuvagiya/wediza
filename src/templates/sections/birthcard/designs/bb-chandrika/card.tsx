/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-chandrika";

/** A pearl moon between two lengths of organza. With a photo the baby is inside the moon; the hour of birth stands beside it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const hour = f.facts.find((x) => x.key === "time");
  const rest = f.facts.filter((x) => x.key !== "time");
  const dense = [f.parents, f.grandparents, f.message, e?.venue, e?.address].join("").length > 190;
  const open = !e && !f.parents && !f.message;
  return (
    <div className="cdk" lang={locale} data-long={dense ? "" : undefined} data-open={open ? "" : undefined} data-full={f.grandparents && e ? "" : undefined}>
      <img className="cdk-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      <img className="cdk-moon" src={`${ART}/moon.webp`} width={1000} height={1000} alt="" loading="eager" />
      {f.photo && <div className="cdk-photo"><img src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /></div>}
      <img className="cdk-veil" src={`${ART}/veil.webp`} width={1080} height={1620} alt="" loading="eager" />
      <div className="cdk-top">
        {f.blessing && <p className="cdk-bless">{f.blessing}</p>}
        <p className="cdk-kicker">{f.kicker}</p>
      </div>
      {hour && <p className="cdk-hour"><span>{hour.label}</span><b>{hour.value}</b></p>}
      <div className="cdk-text">
        <h1 className="cdk-name">{f.title}</h1>
        {f.born && <p className="cdk-born"><span>{s.born}</span> <b>{f.born.long}</b></p>}
        {rest.length > 0 && <dl className="cdk-facts">{rest.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
        {(f.parents || f.grandparents) && (
          <div className="cdk-kin">
            {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
            {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
          </div>
        )}
        {f.message && <p className="cdk-msg">{f.message}</p>}
        {e && (
          <section className="cdk-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
