/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/birthcard/bb-jhumar";
const SHAPES = { time: "sun", weight: "flower", length: "drop" } as const;

/** A brass cradle mobile: the moon holds the name, and every fact hangs on its own thread. */
export function Card({ f, s, locale }: CardDesignProps) {
  const long = [f.message, f.parents, f.event?.venue, f.event?.address].join("").length > 170;
  return (
    <div className="jhm" lang={locale} data-n={f.facts.length} data-long={long ? "" : undefined} data-sparse={!f.event && !f.parents && !f.message ? "" : undefined}>
      <img className="jhm-wall" src={`${ART}/wall.webp`} width={1080} height={2160} alt="" loading="eager" />
      <div className="jhm-moon jhm-hang">
        <div>
          <img src={`${ART}/moon.webp`} width={800} height={844} alt="" loading="eager" />
          <div className="jhm-face">
            <p className="jhm-kicker">{f.kicker}</p>
            <p className="jhm-name">{f.title}</p>
          </div>
        </div>
      </div>
      {f.born && (
        <div className="jhm-date jhm-hang">
          <div>
            <img src={`${ART}/star.webp`} width={360} height={408} alt="" loading="eager" />
            <div className="jhm-face">
              <p>{s.born}</p>
              <p className="jhm-day">{f.born.day}</p>
              <p>{f.born.month}</p>
              <p>{f.born.year}</p>
            </div>
          </div>
        </div>
      )}
      {f.facts.map((x) => (
        <div key={x.key} className="jhm-fact jhm-hang">
          <div>
            <img src={`${ART}/${SHAPES[x.key]}.webp`} width={360} height={408} alt="" loading="eager" />
            <div className="jhm-face">
              <p>{x.label}</p>
              <p className="jhm-value" style={fit(x.value, 8)}>{x.value}</p>
            </div>
          </div>
        </div>
      ))}
      <img className="jhm-ring" src={`${ART}/ring.webp`} width={900} height={236} alt="" loading="eager" />
      {f.blessing && <p className="jhm-bless">{f.blessing}</p>}
      <div className="jhm-foot">
        {f.message && <p className="jhm-message">{f.message}</p>}
        {(f.parents || f.grandparents || f.event) && (
          <div className="jhm-cols">
            {(f.parents || f.grandparents) && (
              <div>
                {f.parents && <p><b>{s.parents}</b> {f.parents}</p>}
                {f.grandparents && <p><b>{s.grandparents}</b> {f.grandparents}</p>}
              </div>
            )}
            {f.event && (
              <div>
                <p><b>{f.event.title}</b></p>
                {(f.event.date || f.event.time) && <p className="jhm-when">{f.event.date && <strong>{f.event.date.day} {f.event.date.month}</strong>} {f.event.time && <span className="jhm-time">{s.onwards(f.event.time)}</span>}</p>}
                {f.event.venue && <p>{f.event.venue}</p>}
                {f.event.address && <p>{f.event.address}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
