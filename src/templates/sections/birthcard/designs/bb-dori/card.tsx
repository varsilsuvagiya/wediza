/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** One blue thread on linen: it draws two booties, then lies down as the line under the title. Almost nothing else. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  const alone = !e && !f.message && kin.length === 0 && f.facts.length === 0;
  return (
    <div className="dri" lang={locale} data-long={long ? "" : undefined} data-alone={alone ? "" : undefined}>
      <img className="dri-bg" src="/templates/birthcard/bb-dori/linen.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="dri-bless">{f.blessing}</p>}
      <p className="dri-kick">{f.kicker}</p>
      <h1>{f.title}</h1>
      <div className="dri-text">
        {f.born && <p className="dri-born"><span>{s.born}</span>{f.born.day} {f.born.month}{alone ? <br /> : " "}{f.born.year}</p>}
        {f.facts.length > 0 && <p className="dri-facts">{f.facts.map((x) => <span key={x.key}><i>{x.label}</i> {x.value}</span>)}</p>}
        {f.message && <p className="dri-note">{f.message}</p>}
        {kin.length > 0 && <div className="dri-kin">{kin.map(([k, v]) => <p key={k}><i>{k}</i>{v}</p>)}</div>}
        {e && (
          <section>
            <h2>{e.title}</h2>
            <p>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>
            {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
