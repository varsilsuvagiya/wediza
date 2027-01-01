/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** A gold crown holds up a canopy of tulle; the baby's portrait and the news stand in the space it keeps free. */
export function Card({ f, s, locale }: CardDesignProps) {
  const long = [f.message, f.parents, f.event?.venue, f.event?.address].join("").length > 170;
  const e = f.event;
  return (
    <div className="rjk" lang={locale} data-photo={f.photo ? "" : undefined} data-long={long ? "" : undefined} data-sparse={!e && !f.parents && !f.message ? "" : undefined}>
      <img className="rjk-art" src="/templates/birthcard/bb-rajkumari/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="rjk-in">
        {f.photo && <div className="rjk-photo"><img src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /></div>}
        <div>
          <p className="rjk-kicker">{f.kicker}</p>
          <p className="rjk-name">{f.title}</p>
        </div>
        {f.born && <p className="rjk-born"><small>{s.born}</small> {f.born.day} {f.born.month} {f.born.year}</p>}
        {f.facts.length > 0 && <div className="rjk-facts">{f.facts.map((x) => <p key={x.key}><small>{x.label}</small> {x.value}</p>)}</div>}
        {f.message && <p className="rjk-message">{f.message}</p>}
        {f.parents && <p className="rjk-parents"><small>{s.parents}</small> {f.parents}</p>}
        {e && (
          <div className="rjk-event">
            <p className="rjk-title">{e.title}</p>
            {(e.date || e.time) && <p>{e.date && <b>{e.date.day} {e.date.month}</b>}{e.date && e.time && ", "}{e.time && s.onwards(e.time)}</p>}
            {(e.venue || e.address) && <p>{e.venue && <span>{e.venue}</span>} {e.address && <span>{e.address}</span>}</p>}
          </div>
        )}
        {(f.grandparents || f.blessing) && (
          <div className="rjk-hem">
            {f.blessing && <p>{f.blessing}</p>}
            {f.grandparents && <p><small>{s.grandparents}</small> {f.grandparents}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
