/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-ramtu-ghar";
const Shutter = ({ right }: { right?: boolean }) => <img className="rgh-shutter" data-right={right ? "" : undefined} src={`${ART}/shutter.webp`} width={160} height={400} alt="" />;

/** The front of a doll's house: the title on the signboard, one window for each piece of news, the party on the front door, the baby in the attic window. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const dense = [f.parents, f.grandparents, f.message, e?.venue, e?.address].join("").length > 190;
  return (
    <div className="rgh" lang={locale} data-dense={dense ? "" : undefined} data-full={f.grandparents && e ? "" : undefined} data-facts={f.facts.length}>
      <img className="rgh-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      {f.photo
        ? <img className="rgh-attic rgh-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} />
        : <img className="rgh-attic" src={`${ART}/attic.webp`} width={420} height={460} alt="" loading="eager" />}
      <img className="rgh-cat" src={`${ART}/cat.webp`} width={220} height={242} alt="" />
      <div className="rgh-house">
        <header className="rgh-sign">
          {f.blessing && <p className="rgh-bless">{f.blessing}</p>}
          <h1 className="rgh-title">{f.title}</h1>
          <p className="rgh-kicker">{f.kicker}</p>
        </header>
        <div className="rgh-windows">
          {f.born && (
            <div className="rgh-date">
              <Shutter />
              <p className="rgh-pane"><b>{f.born.day}</b><span><small>{s.born}</small>{f.born.month} {f.born.year}</span></p>
              <Shutter right />
            </div>
          )}
          {f.facts.length > 0 && (
            <div className="rgh-row">
              {f.facts.map((x) => (
                <div key={x.key} className="rgh-fact">
                  <p className="rgh-pane"><span>{x.label}</span><b>{x.value}</b></p>
                  <img className="rgh-box" src={`${ART}/box.webp`} width={500} height={150} alt="" />
                </div>
              ))}
            </div>
          )}
        </div>
        {(f.parents || f.grandparents || f.message) && (
          <div className="rgh-wall">
            {f.parents && <p><span>{s.parents}</span> <b>{f.parents}</b></p>}
            {f.grandparents && <p><span>{s.grandparents}</span> <b>{f.grandparents}</b></p>}
            {f.message && <p className="rgh-msg">{f.message}</p>}
          </div>
        )}
        {e ? (
          <section className="rgh-door">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p className="rgh-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address && <span>{e.address}</span>}</p>}
          </section>
        ) : (
          <div className="rgh-door rgh-shut" aria-hidden><img src={`${ART}/wreath.webp`} width={330} height={396} alt="" /></div>
        )}
      </div>
    </div>
  );
}
