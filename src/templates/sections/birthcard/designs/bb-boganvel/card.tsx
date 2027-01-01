/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Bougainvillea pours in from the top right; the words stand on the sunlit wall below it, flush left. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  // a lot to print: smaller type, one-line headline
  const dense = [f.message, f.parents, f.grandparents, e?.venue, e?.address].join("").length > 220;
  const cut = f.title.lastIndexOf(" ");
  return (
    <div className="bgv" lang={locale} data-long={dense ? "" : undefined} data-full={f.grandparents && e ? "" : undefined} data-up={f.blessing ? "" : undefined} data-bare={!kin.length && !e && !f.message ? "" : undefined}>
      <img className="bgv-wall" src="/templates/birthcard/bb-boganvel/wall.webp" width={1080} height={2657} alt="" loading="eager" />
      {f.blessing && <p className="bgv-bless">{f.blessing}</p>}
      <div className="bgv-text">
        <p className="bgv-kicker">{f.kicker}</p>
        <h1 className="bgv-name">{dense ? f.title : <>{f.title.slice(0, cut)}<br />{f.title.slice(cut + 1)}</>}</h1>
        {f.born && <p className="bgv-born"><span>{s.born}</span> <b>{f.born.long}</b></p>}
        {f.facts.length > 0 && <dl className="bgv-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
        {f.message && <p className="bgv-msg">{f.message}</p>}
        {kin.length > 0 && <div className="bgv-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span><b>{v}</b></p>)}</div>}
        {e && (
          <section className="bgv-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p className="bgv-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
