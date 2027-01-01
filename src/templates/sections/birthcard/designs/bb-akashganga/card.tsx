/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** The Milky Way in beads on plum velvet: the news above it beside the large pearl, the family and the party below it, flush right. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  // a lot to print: smaller type
  const dense = [f.message, f.parents, f.grandparents, e?.venue, e?.address].join("").length > 220;
  const cut = f.title.lastIndexOf(" ");
  const low = f.message || kin.length > 0 || e;
  const born = f.born && <p className="akg-born"><span>{s.born}</span> <b>{f.born.long}</b></p>;
  return (
    <div className="akg" lang={locale} data-dense={dense ? "" : undefined}>
      <img className="akg-velvet" src="/templates/birthcard/bb-akashganga/velvet.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="akg-up">
        {f.blessing && <p className="akg-bless">{f.blessing}</p>}
        <p className="akg-kicker">{f.kicker}</p>
        <h1 className="akg-title">{f.title.slice(0, cut)}<br />{f.title.slice(cut + 1)}</h1>
        {low && born}
        {f.facts.length > 0 && <dl className="akg-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
      </div>
      <div className="akg-low" data-solo={low ? undefined : ""}>
        {!low && born}
        {f.message && <p className="akg-msg">{f.message}</p>}
        {kin.length > 0 && <div className="akg-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span><b>{v}</b></p>)}</div>}
        {e && (
          <section className="akg-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p className="akg-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && <i>, </i>}{e.address}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
