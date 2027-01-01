/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** A pile of knitted baby clothes: the news is woven into the garment label, the facts and the party are on the care label. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, long = [f.message, f.parents, e?.venue, e?.address].join("").length > 170;
  const care = f.facts.length > 0 || e;
  return (
    <div className="jbl" lang={locale} data-rich={f.grandparents ? "" : undefined} data-long={long ? "" : undefined} data-sparse={!e && !f.parents && !f.message ? "" : undefined}>
      <img className="jbl-art" src="/templates/birthcard/bb-jhablu/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="jbl-label">
        <i className="jbl-tack" aria-hidden /><i className="jbl-tack" aria-hidden /><i className="jbl-tack" aria-hidden /><i className="jbl-tack" aria-hidden />
        {f.blessing && <p className="jbl-bless">{f.blessing}</p>}
        <p className="jbl-kicker">{f.kicker}</p>
        <p className="jbl-title">{f.title}</p>
        {f.born && <p className="jbl-born"><small>{s.born}</small> {f.born.day} {f.born.month} {f.born.year}</p>}
        {f.message && <p className="jbl-message">{f.message}</p>}
        {(f.parents || f.grandparents) && (
          <div className="jbl-family">
            {f.parents && <p><small>{s.parents}</small> {f.parents}</p>}
            {f.grandparents && <p><small>{s.grandparents}</small> {f.grandparents}</p>}
          </div>
        )}
      </div>
      {care && (
        <div className="jbl-care">
          {f.facts.length > 0 && <div className="jbl-facts">{f.facts.map((x) => <p key={x.key}><span>{x.label}</span> <b>{x.value}</b></p>)}</div>}
          {e && (
            <div className="jbl-event">
              <p className="jbl-sub">{e.title}</p>
              {e.date && <p className="jbl-day">{e.date.day} {e.date.month}</p>}
              {e.time && <p>{s.onwards(e.time)}</p>}
              {e.venue && <p>{e.venue}</p>}
              {e.address && <p>{e.address}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
