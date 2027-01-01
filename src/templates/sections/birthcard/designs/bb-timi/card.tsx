/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** A dive: the title floats in the sunlit water, a whale rises with her calf, and a depth scale at the right edge carries the facts. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, long = [f.message, f.parents, e?.venue, e?.address].join("").length > 170;
  return (
    <div className="tmi" lang={locale} data-long={long ? "" : undefined} data-sparse={!e && !f.parents && !f.message ? "" : undefined}>
      <img className="tmi-art" src="/templates/birthcard/bb-timi/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="tmi-bless">{f.blessing}</p>}
      <div className="tmi-top">
        <p className="tmi-kicker">{f.kicker}</p>
        <p className="tmi-title">{f.title}</p>
        {f.born && <p className="tmi-born"><small>{s.born}</small>{f.born.day} {f.born.month} <span>{f.born.year}</span></p>}
      </div>
      {f.facts.length > 0 && (
        <div className="tmi-scale" data-n={f.facts.length}>{f.facts.map((x) => <p key={x.key}><small>{x.label}</small>{x.value}</p>)}</div>
      )}
      {(f.message || f.parents || f.grandparents || e) && (
        <div className="tmi-low">
          {f.message && <p className="tmi-message">{f.message}</p>}
          {(f.parents || f.grandparents || e) && (
            <div className="tmi-cols">
              {(f.parents || f.grandparents) && (
                <div>
                  {f.parents && <p><small>{s.parents}</small>{f.parents}</p>}
                  {f.grandparents && <p><small>{s.grandparents}</small>{f.grandparents}</p>}
                </div>
              )}
              {e && (
                <div>
                  <p><small>{e.title}</small>{e.date && <b>{e.date.day} {e.date.month}</b>}</p>
                  {e.time && <p>{s.onwards(e.time)}</p>}
                  {e.venue && <p>{e.venue}</p>}
                  {e.address && <p>{e.address}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
