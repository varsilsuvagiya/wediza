/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Seven satin ribbons fall from a cotton cloud down the left side; each fact is lettered beside the end of a ribbon. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  return (
    <div className="stg" lang={locale} data-long={f.message.length > 90 ? "" : undefined} data-facts={f.facts.length} data-open={!e && kin.length === 0 ? "" : undefined}>
      <img className="stg-bg" src="/templates/birthcard/bb-satrangi/bg.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="stg-top">
        {f.blessing && <p className="stg-bless">{f.blessing}</p>}
        <p className="stg-kicker">{f.kicker}</p>
        <h1 className="stg-name">{f.title}</h1>
        {f.born && <p className="stg-born"><span>{s.born}</span><b>{f.born.long}</b></p>}
        {f.message && <p className="stg-msg">{f.message}</p>}
        {kin.map(([k, v]) => <p key={k} className="stg-kin"><span>{k}</span><b>{v}</b></p>)}
      </div>
      {f.facts.map((x, i) => <p key={x.key} className="stg-fact" data-at={i}><b style={fit(x.value, 8)}>{x.value}</b> <span>{x.label}</span></p>)}
      {e && (
        <section className="stg-party">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
          {e.venue && <p>{e.venue}</p>}
          {e.address && <p>{e.address}</p>}
        </section>
      )}
    </div>
  );
}
