/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Lavender rows run to the horizon at dusk: the news in the sky, the parents on the glowing horizon, the rest among the flowers in front. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const front = f.facts.length > 0 || e;
  return (
    <div className="swp" lang={locale} data-long={f.message.length > 90 ? "" : undefined} data-open={kin.length === 0 ? "" : undefined}>
      <img className="swp-bg" src="/templates/birthcard/bb-swapna/field.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="swp-sky">
        {f.blessing && <p className="swp-bless">{f.blessing}</p>}
        <p className="swp-kicker">{f.kicker}</p>
        <h1 className="swp-name">{f.title}</h1>
        {f.born && <p className="swp-born">{s.born} <b>{f.born.long}</b></p>}
        {f.message && <p className="swp-msg">{f.message}</p>}
      </div>
      {kin.length > 0 && <div className="swp-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span> <b>{v}</b></p>)}</div>}
      {front && (
        <div className="swp-front">
          {f.facts.length > 0 && <ul className="swp-facts">{f.facts.map((x) => <li key={x.key}><b>{x.value}</b><span>{x.label}</span></li>)}</ul>}
          {e && (
            <section className="swp-party">
              <h2>{e.title}</h2>
              {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
              {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
