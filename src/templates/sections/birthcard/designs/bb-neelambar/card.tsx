/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-neelambar";

/** A blue silk swaddle with one gold pin. The baby looks out of the opening; weight and length are on the woven label of the hem. */
export function Card({ f, s, locale }: CardDesignProps) {
  const long = [f.message, f.parents, f.event?.venue, f.event?.address].join("").length > 170;
  const e = f.event, size = f.facts.filter((x) => x.key !== "time"), time = f.facts.find((x) => x.key === "time");
  return (
    <div className="nlb" lang={locale} data-long={long ? "" : undefined} data-sparse={!e && !f.parents && !f.message ? "" : undefined}>
      <img className="nlb-art" src={`${ART}/scene.webp`} width={1080} height={2160} alt="" loading="eager" />
      {f.photo && (
        <div className="nlb-open">
          <img className="nlb-baby" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} />
          <img className="nlb-rim" src={`${ART}/hole.webp`} width={568} height={568} alt="" loading="eager" />
        </div>
      )}
      {f.blessing && <p className="nlb-bless">{f.blessing}</p>}
      {size.length > 0 && <div className="nlb-label">{size.map((x) => <p key={x.key}><span>{x.label}</span> <b>{x.value}</b></p>)}</div>}
      <div className="nlb-text">
        <div>
          <p className="nlb-kicker">{f.kicker}</p>
          <p className="nlb-name">{f.title}</p>
        </div>
        {(f.born || time) && (
          <div className="nlb-born">
            {f.born && <p><small>{s.born}</small> {f.born.day} {f.born.month} {f.born.year}</p>}
            {time && <p><small>{time.label}</small> {time.value}</p>}
          </div>
        )}
        {f.message && <p className="nlb-message">{f.message}</p>}
        {(f.parents || f.grandparents || e) && (
          <div className="nlb-cols">
            {(f.parents || f.grandparents) && (
              <div>
                {f.parents && <p><small>{s.parents}</small> {f.parents}</p>}
                {f.grandparents && <p><small>{s.grandparents}</small> {f.grandparents}</p>}
              </div>
            )}
            {e && (
              <div>
                <p><small>{e.title}</small> {e.date && <b>{e.date.day} {e.date.month}</b>}</p>
                {e.time && <p>{s.onwards(e.time)}</p>}
                {e.venue && <p>{e.venue}</p>}
                {e.address && <p>{e.address}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
