/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Kurinji, the blue flower of the Nilgiris, leans in from the lower left; the text keeps to the right edge. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, long = [f.message, f.parents, e?.venue, e?.address].join("").length > 170;
  return (
    <div className="krj" lang={locale} data-long={long ? "" : undefined} data-sparse={!e && !f.parents && !f.message ? "" : undefined}>
      <img className="krj-art" src="/templates/birthcard/bb-kurinji/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="krj-head">
        {f.blessing && <p className="krj-bless">{f.blessing}</p>}
        <p className="krj-kicker">{f.kicker}</p>
        <p className="krj-title">{f.title}</p>
        {f.born && <p className="krj-born"><small>{s.born}</small>{f.born.day} {f.born.month} {f.born.year}</p>}
        {f.facts.length > 0 && <div className="krj-facts">{f.facts.map((x) => <p key={x.key}><small>{x.label}</small>{x.value}</p>)}</div>}
      </div>
      <div className="krj-low">
        {f.message && <p className="krj-message">{f.message}</p>}
        {f.parents && <p><small>{s.parents}</small>{f.parents}</p>}
        {f.grandparents && <p><small>{s.grandparents}</small>{f.grandparents}</p>}
        {e && (
          <div className="krj-event">
            <p className="krj-sub">{e.title}</p>
            {(e.date || e.time) && <p>{e.date && <b>{e.date.day} {e.date.month}</b>} {e.time && s.onwards(e.time)}</p>}
            {e.venue && <p>{e.venue}</p>}
            {e.address && <p>{e.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
