/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const art = "/templates/birthcard/bb-chokdi/";
/** Cross-stitch motifs of the sampler row, one letter per stitch: r red, b blue, n navy, y yellow. */
const motif = {
  time: ["...y...", ".y.y.y.", "..yyy..", "yyyryyy", "..yyy..", ".y.y.y.", "...y..."],
  weight: [".......", ".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
  length: ["...b...", ".b.b.b.", "..bbb..", ".b.b.b.", "...n...", ".nnn...", "...nnn."],
};
const ink = { r: "#c53636", b: "#4f88c4", n: "#3f7a55", y: "#e0a022" };
const Sampler = ({ of }: { of: keyof typeof motif }) => (
  <svg viewBox="0 0 7 7" aria-hidden>
    {motif[of].flatMap((row, y) => [...row].map((c, x) => c !== "." && <path key={`${x}-${y}`} d={`M${x + 0.16} ${y + 0.16}l.68.68m0-.68-.68.68`} stroke={ink[c as keyof typeof ink]} strokeWidth="0.3" strokeLinecap="round" />))}
  </svg>
);

/** A scalloped cotton patch sewn a little askew on gingham. The big words are satin stitch, the facts a cross-stitch sampler row. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const full = !!(f.grandparents && e);
  const long = `${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190;
  return (
    <div className="ckd" lang={locale} data-full={full ? "" : undefined} data-long={long ? "" : undefined}>
      <div className="ckd-cloth" aria-hidden />
      <div className="ckd-patch">
        <img className="ckd-cotton" src={`${art}patch.webp`} width={994} height={1858} alt="" loading="eager" />
        <img className="ckd-button" src={`${art}button.webp`} width={240} height={256} alt="" />
        <img className="ckd-button" src={`${art}button.webp`} width={240} height={256} alt="" />
        <div className="ckd-text">
          {f.blessing && <p className="ckd-bless">{f.blessing}</p>}
          <div>
            <p className="ckd-kicker">{f.kicker}</p>
            <h1 className="ckd-title">{f.title}</h1>
          </div>
          <img className="ckd-ducks" src={`${art}ducks.webp`} width={828} height={240} alt="" />
          {f.born && <p className="ckd-born"><span>{s.born}</span> <b>{f.born.long}</b></p>}
          {f.message && <p className="ckd-msg">{f.message}</p>}
          {f.facts.length > 0 && <dl className="ckd-facts">{f.facts.map((x) => <div key={x.key}><Sampler of={x.key} /><dd>{x.value}</dd><dt>{x.label}</dt></div>)}</dl>}
          {(f.parents || f.grandparents) && (
            <div className="ckd-kin">
              {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
              {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
            </div>
          )}
          {e && (
            <div className="ckd-party">
              <h2>{e.title}</h2>
              {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
              {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
