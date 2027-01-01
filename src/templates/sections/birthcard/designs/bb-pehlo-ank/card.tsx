/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";

const words = {
  en: { issue: "First issue", by: "Edited by" },
  gu: { issue: "પહેલો અંક", by: "સંપાદક" },
  hi: { issue: "पहला अंक", by: "संपादक" },
};

/** Rough width of a word in em, so that the masthead can fill the cover from edge to edge like a real one. */
const em = (w: string) => {
  const latin = /^[\u0000-\u024f\u2019]+$/.test(w);
  return [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(w)].reduce((n, { segment: c }) => n + (!latin ? 0.66 : /[mwMW]/.test(c) ? 0.92 : /[ijlI!.'’ ]/.test(c) ? 0.33 : /[frst]/.test(c) ? 0.45 : /[A-Z]/.test(c) ? 0.76 : 0.57), 0);
};
/** Bars of the cover code, drawn from the digits of the birth date. */
const bars = (code: string) => {
  let x = 0;
  const list = [...`${code}${code}`].flatMap((c, i) => {
    const n = Number(c) || 0, a = 1 + (n % 3), b = 1 + ((n >> 1) % 3), at = x;
    x += a + b + 2 + (i % 2);
    return [[at, a], [at + a + 1, b]];
  });
  return { d: list.map(([at, w]) => `M${at} 0h${w}v10h-${w}z`).join(""), w: x - 1 };
};

/** The first issue of a magazine: the baby on the cover (or the blue blanket), the headline as masthead, the facts as cover lines. */
export function Card({ f, s, locale }: CardDesignProps) {
  const w = words[locale];
  const e = f.event;
  // a lot to print: smaller type, one-line headline
  const dense = [f.message, f.parents, f.grandparents, e?.venue, e?.address].join("").length > 220;
  const rest = f.facts.length > 0 || f.message || f.parents || f.grandparents || e;
  const stack = !f.photo && !dense, cut = f.title.lastIndexOf(" ");
  const lines = stack ? [f.title.slice(0, cut), f.title.slice(cut + 1)] : [f.title];
  const size = Math.min(!stack || !rest ? (locale === "en" ? 34 : 27) : locale === "en" ? 28 : 21, 87 / Math.max(...lines.map(em)));
  const code = f.born ? `${f.born.day.padStart(2, "0")}${f.born.year}` : "1";
  const strip = bars(code);
  return (
    <div className="pan" lang={locale} data-photo={f.photo ? "" : undefined} data-long={dense ? "" : undefined} data-stack={stack ? "" : undefined} data-full={f.grandparents && e ? "" : undefined} data-bare={rest ? undefined : ""}>
      <img className="pan-cover" src={f.photo ?? "/templates/birthcard/bb-pehlo-ank/blanket.webp"} alt={f.photo ? s.photo : ""} style={f.photo ? { objectPosition: f.photoPosition } : undefined} loading="eager" />
      <header className="pan-head">
        {f.blessing && <p className="pan-bless">{f.blessing}</p>}
        <p className="pan-top"><b>{f.kicker}</b><span>{w.issue}</span></p>
        <h1 className="pan-mast" style={{ "--mast": `${size.toFixed(2)}cqw` } as CSSProperties}>{lines.map((l, i) => <span key={i}>{l} </span>)}</h1>
        {f.born && <p className="pan-date"><span>{s.born}</span> <b>{f.born.long}</b></p>}
      </header>
      <div className="pan-lines">
        {f.facts.length > 0 && (
          <dl className="pan-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
        )}
        <p className="pan-story">{f.message || s.storyBegins}</p>
      </div>
      {(f.parents || f.grandparents) && (
        <div className="pan-by">
          {f.parents && <p><span>{w.by}</span><b>{f.parents}</b></p>}
          {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
        </div>
      )}
      <footer className="pan-foot">
        {e && (
          <section className="pan-next">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p className="pan-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && <br />}{e.address}</p>}
          </section>
        )}
        <svg className="pan-code" viewBox={`-5 -1.6 ${strip.w + 10} 13.2`} preserveAspectRatio="none" aria-hidden><path d={strip.d} /></svg>
      </footer>
    </div>
  );
}
