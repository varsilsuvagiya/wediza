/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const Star = ({ r }: { r: number }) => <svg viewBox="-10 -10 20 20" aria-hidden><path d="M0-10 1.9-1.9 10 0 1.9 1.9 0 10-1.9 1.9-10 0-1.9-1.9Z" fill="currentColor" transform={`scale(${r})`} /></svg>;

/** A star chart with the baby in the middle. The facts are its legend, as at the foot of an old map. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const title = (
    <div className="nks-title">
      <p className="nks-kicker">{f.kicker}</p>
      <h1 className="nks-name">{f.title}</h1>
    </div>
  );
  return (
    <div className="nks" lang={locale} data-long={`${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190 ? "" : undefined} data-photo={f.photo ? "" : undefined} data-short={!e && !f.parents && !f.message && f.facts.length === 0 ? "" : undefined}>
      <img className="nks-sky" src="/templates/birthcard/bb-nakshatra/sky.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="nks-bless">{f.blessing}</p>}
      <div className="nks-chart">
        <img src="/templates/birthcard/bb-nakshatra/chart.webp" width={1015} height={1015} alt="" loading="eager" />
        {f.photo ? <img className="nks-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /> : title}
      </div>
      <div className="nks-foot">
        {(f.photo || f.born) && (
          <div>
            {f.photo && title}
            {f.born && <p className="nks-born">{s.born} <b>{f.born.long}</b></p>}
          </div>
        )}
        {f.message && <p className="nks-msg">{f.message}</p>}
        {(f.facts.length > 0 || f.parents || f.grandparents) && (
          <div className="nks-legend">
            {f.facts.length > 0 && <dl>{f.facts.map((x, i) => <div key={x.key}><dt><Star r={1 - i * 0.22} />{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
            {(f.parents || f.grandparents) && (
              <div className="nks-kin">
                {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
                {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
              </div>
            )}
          </div>
        )}
        {e && (
          <div className="nks-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
