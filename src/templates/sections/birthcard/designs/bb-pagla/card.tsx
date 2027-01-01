/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-pagla";

/** A hospital record card: typed answers in ruled boxes, two inked footprints, and a slip or a photo under the paper clip. */
export function Card({ f, s, locale }: CardDesignProps) {
  const family = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const e = f.event;
  const long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  return (
    <div className="pgl" lang={locale} data-long={long ? "" : undefined} data-facts={f.facts.length} data-open={!e && family.length === 0 && !f.message ? "" : undefined}>
      <img className="pgl-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      <header className="pgl-head">
        <div className="pgl-clip">
          {f.photo ? <img className="pgl-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /> : <p className="pgl-slip">{f.kicker}</p>}
          <img className="pgl-wire" src={`${ART}/clip.webp`} width={150} height={360} alt="" />
        </div>
        <div className="pgl-who">
          {f.blessing && <p className="pgl-bless">{f.blessing}</p>}
          <p className="pgl-form">{s.card}</p>
          <h1 className="pgl-name">{f.title}</h1>
        </div>
      </header>
      <div className="pgl-mid">
        <dl className="pgl-boxes">
          {f.born && (
            <div className="pgl-born">
              <dt>{s.born}</dt>
              <dd><b>{f.born.day}</b><span>{f.born.month}<br />{f.born.year}</span></dd>
            </div>
          )}
          {f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}
        </dl>
        <div className="pgl-ink">
          {f.photo && <p className="pgl-stamp">{f.kicker}</p>}
          <img className="pgl-feet" src={`${ART}/feet.webp`} width={600} height={690} alt="" />
        </div>
      </div>
      {(family.length > 0 || f.message) && (
        <div className="pgl-rows">
          {family.map(([k, v]) => <p key={k}><small>{k}</small>{v}</p>)}
          {f.message && <p className="pgl-note">{f.message}</p>}
        </div>
      )}
      {e && (
        <section className="pgl-visit">
          <h2>{e.title}</h2>
          <div>
            {(e.date || e.time) && <p className="pgl-when">{e.date && <b>{e.date.day} {e.date.month}</b>}{e.time && <span>{e.time}</span>}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address && <span>{e.address}</span>}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
