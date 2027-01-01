/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Twelve balloons rise over the white desert at dawn: the birth is told down the left of the sky, each of the three largest carries one fact under its basket, the party is on the salt. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  return (
    <div className="vhr" lang={locale} data-long={f.message.length > 90 ? "" : undefined} data-open={!f.message && kin.length === 0 ? "" : undefined} data-rich={f.blessing && f.grandparents ? "" : undefined}>
      <img className="vhr-bg" src="/templates/birthcard/bb-vihar/rann.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="vhr-sky">
        {f.blessing && <p className="vhr-bless">{f.blessing}</p>}
        <p className="vhr-kicker">{f.kicker}</p>
        <h1 className="vhr-name">{f.title}</h1>
        {f.born && <p className="vhr-born"><span>{s.born}</span> <b>{f.born.long}</b></p>}
        {f.message && <p className="vhr-msg">{f.message}</p>}
        {kin.length > 0 && <div className="vhr-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span> <b>{v}</b></p>)}</div>}
      </div>
      {f.facts.map((x, i) => <p key={x.key} className="vhr-fact" data-at={i}><b>{x.value}</b><span>{x.label}</span></p>)}
      {e && (
        <section className="vhr-party">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
          {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
        </section>
      )}
    </div>
  );
}
