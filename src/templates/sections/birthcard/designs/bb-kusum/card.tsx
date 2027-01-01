/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** One enormous flower in the lower corner; the words keep to the dry paper above it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const dense = [f.parents, f.grandparents, f.message, e?.venue, e?.address].join("").length > 190;
  const open = !e && !f.parents && !f.message;
  return (
    <div className="ksm" lang={locale} data-dense={dense ? "" : undefined} data-open={open ? "" : undefined} data-full={f.grandparents && e ? "" : undefined}>
      <img className="ksm-bg" src="/templates/birthcard/bb-kusum/bg.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ksm-text">
        {f.blessing && <p className="ksm-bless">{f.blessing}</p>}
        <p className="ksm-kicker">{f.kicker}</p>
        <h1 className="ksm-title">{f.title}</h1>
        {f.born && <p className="ksm-born">{s.born} <b>{f.born.long}</b></p>}
        {f.facts.length > 0 && <ul className="ksm-facts">{f.facts.map((x) => <li key={x.key}>{x.label} <b>{x.value}</b></li>)}</ul>}
        {(f.parents || f.grandparents) && (
          <div className="ksm-kin">
            {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
            {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
          </div>
        )}
        {f.message && <p className="ksm-note">{f.message}</p>}
        {e && (
          <section className="ksm-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && <br />}{e.address}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
