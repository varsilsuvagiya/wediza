/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const art = "/templates/birthcard/bb-hansini/";

/** A cygnet sits between its mother's wings; the news is in the pale air above, parted by a string of pearls. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const below = f.facts.length > 0 || e;
  const size = f.message.length > 90 ? "long" : f.grandparents ? "rich" : below || kin.length ? "full" : "open";
  return (
    <div className="hns" lang={locale} data-size={size}>
      <img className="hns-wings" src={`${art}wings.webp`} width={1080} height={1253} alt="" loading="eager" />
      <div className="hns-air">
        {f.blessing && <p className="hns-bless">{f.blessing}</p>}
        <p className="hns-kicker">{f.kicker}</p>
        <h1 className="hns-name">{f.title}</h1>
        {f.born && <p className="hns-born">{s.born} <b>{f.born.long}</b></p>}
        {f.message && <p className="hns-msg">{f.message}</p>}
        {kin.length > 0 && <div className="hns-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span> <b>{v}</b></p>)}</div>}
        {below && <img className="hns-pearls" src={`${art}pearls.webp`} width={778} height={162} alt="" />}
        {f.facts.length > 0 && <ul className="hns-facts">{f.facts.map((x) => <li key={x.key}><b>{x.value}</b><span>{x.label}</span></li>)}</ul>}
        {e && (
          <section className="hns-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
