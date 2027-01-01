/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const art = "/templates/birthcard/bb-gubbaro/";

/** The announcement is printed on the belt of a big balloon; the baby rides in the basket and the facts hang on as sandbags. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const foot = f.parents || f.grandparents || e;
  return (
    <div className="gbr" lang={locale} data-long={`${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190 ? "" : undefined} data-high={foot ? undefined : ""} data-full={f.grandparents && e ? "" : undefined}>
      <img className="gbr-sky" src={`${art}sky.webp`} width={1080} height={2160} alt="" loading="eager" />
      <div className="gbr-rig">
        {f.facts.map((x, i) => (
          <div key={x.key} className="gbr-bag" data-at={i}>
            <i aria-hidden />
            <img src={`${art}bag.webp`} width={281} height={292} alt="" />
            <p><b style={fit(x.value, 6)}>{x.value}</b><span>{x.label}</span></p>
          </div>
        ))}
        <svg className="gbr-ropes" viewBox="0 0 100 40" aria-hidden>
          <path d="M39.6 0 34.6 29M46 0 43.5 29M54 0 56.5 29M60.4 0 65.4 29" />
        </svg>
        <img className="gbr-balloon" src={`${art}balloon.webp`} width={1080} height={1180} alt="" loading="eager" />
        {f.photo ? <img className="gbr-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /> : <img className="gbr-bundle" src={`${art}bundle.webp`} width={432} height={324} alt="" />}
        <img className="gbr-basket" src={`${art}basket.webp`} width={432} height={324} alt="" />
        <div className="gbr-belt">
          {f.blessing && <p className="gbr-bless">{f.blessing}</p>}
          <p className="gbr-kicker">{f.kicker}</p>
          <h1 className="gbr-name">{f.title}</h1>
          {f.born && <p className="gbr-born"><span>{s.born}</span> <b>{f.born.long}</b></p>}
          {f.message && <p className="gbr-msg">{f.message}</p>}
        </div>
      </div>
      {foot && (
        <div className="gbr-foot">
          {(f.parents || f.grandparents) && (
            <div className="gbr-kin">
              {f.parents && <p><span>{s.parents}</span> <b>{f.parents}</b></p>}
              {f.grandparents && <p><span>{s.grandparents}</span> <b>{f.grandparents}</b></p>}
            </div>
          )}
          {e && (
            <div className="gbr-party">
              <h2>{e.title}</h2>
              {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
              {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
