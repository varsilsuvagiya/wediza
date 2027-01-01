/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** A fashion-book page: one tall photo on the right, everything else small and quiet in the margin, the title turned along the photo's edge. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  return (
    <div className="chb" lang={locale} data-size={f.message.length > 90 ? "long" : f.grandparents ? "rich" : !f.message && kin.length === 0 ? "open" : undefined}>
      {f.photo ? <img className="chb-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /> : <img className="chb-photo" src="/templates/birthcard/bb-chhabi/silk.webp" width={878} height={3000} alt="" loading="eager" />}
      <div className="chb-margin">
        <div>
          {f.blessing && <p className="chb-bless">{f.blessing}</p>}
          <p className="chb-kicker">{f.kicker}</p>
        </div>
        <h1 className="chb-title">{f.title}</h1>
        <div className="chb-notes">
          {f.born && <p className="chb-born"><span>{s.born}</span><b>{f.born.day}</b><span>{f.born.month} {f.born.year}</span></p>}
          {f.facts.length > 0 && <dl>{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          {kin.map(([k, v]) => <p key={k} className="chb-kin"><span>{k}</span>{v}</p>)}
          {f.message && <p className="chb-msg">{f.message}</p>}
        </div>
      </div>
      {e && (
        <section className="chb-party">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
          {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
        </section>
      )}
    </div>
  );
}
