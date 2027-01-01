/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const art = "/templates/birthcard/bb-gulistan/";
/** Beds around the pool, always in balance: one below it, two beside it, or all three. */
const places = [[], ["below"], ["left", "right"], ["left", "below", "right"]];

/** A formal rose garden from straight above: the news on the great lawn, the photo in the round pool, each fact in its own clipped bed. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const foot = kin.length > 0 || e;
  const born = f.born && <p className="gls-born"><span>{s.born}</span> <b>{f.born.long}</b></p>;
  return (
    <div className="gls" lang={locale} data-long={f.message.length > 90 ? "" : undefined} data-open={foot ? undefined : ""}>
      <img className="gls-bg" src={`${art}garden.webp`} width={1080} height={2160} alt="" loading="eager" />
      {f.photo && <img className="gls-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} />}
      <div className="gls-lawn">
        {f.blessing && <p className="gls-bless">{f.blessing}</p>}
        <p className="gls-kicker">{f.kicker}</p>
        <h1 className="gls-title">{f.title}</h1>
        {foot && born}
        {f.message && <p className="gls-msg">{f.message}</p>}
      </div>
      {f.facts.map((x, i) => (
        <div key={x.key} className="gls-bed" data-at={places[f.facts.length][i]}>
          <img src={`${art}bed.webp`} width={281} height={227} alt="" />
          <p><b>{x.value}</b><span>{x.label}</span></p>
        </div>
      ))}
      <div className="gls-lawn gls-foot">
        {!foot && born}
        {kin.length > 0 && <div className="gls-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span> <b>{v}</b></p>)}</div>}
        {e && (
          <section className="gls-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
