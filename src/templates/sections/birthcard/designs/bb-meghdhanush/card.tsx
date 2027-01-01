/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-meghdhanush";
/** The arches that carry the facts, from the outside in: radius of the lettering (its baseline), its colour, step towards the eye. */
const arches = [[41.6, "#fdf3e1", 0], [35.6, "#ffffff", 1.6], [29.4, "#22323c", 3.2]] as const;
/** The rendered arch stands z in front of the picture plane (eye at 50, 92, 420). */
const near = (z: number) => { const k = 420 / (420 - z); return `translate(${50 - 50 * k} ${92 - 92 * k}) scale(${k})`; };

/** Gujarati and Hindi letters must stay joined, so whole words are turned along the arch: each word with its angle, the line centred on the top. */
function around(words: string[], r: number) {
  const size = words.map((w) => [...w.replace(/\p{M}/gu, "")].reduce((t, c) => t + (/[.:]/.test(c) ? 1.2 : /[\dA-Z]/i.test(c) ? 2.7 : 2.9), 0)), gap = 1.5;
  let at = -(size.reduce((t, v) => t + v, 0) + gap * (words.length - 1)) / 2;
  return words.map((w, i) => { const a = at + size[i] / 2; at += size[i] + gap; return [w, Math.round((a / r) * 573) / 10] as const; });
}

/** A wooden stacking rainbow: the facts are lettered on the arches, and the photo or a wooden sun stands under the smallest one. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, kin = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  return (
    <div className="mgh" lang={locale} data-long={long ? "" : undefined} data-both={f.parents && f.grandparents ? "" : undefined} data-open={!f.message && kin.length === 0 ? "" : undefined}>
      <img className="mgh-bg" src={`${ART}/arches.webp`} width={1080} height={2160} alt="" loading="eager" />
      <div className="mgh-top">
        {f.blessing && <p className="mgh-bless">{f.blessing}</p>}
        <p className="mgh-kick">{f.kicker}</p>
        <h1>{f.title}</h1>
        {f.born && <p className="mgh-born"><span>{s.born}</span> {f.born.day} {f.born.month} {f.born.year}</p>}
        {f.message && <p className="mgh-note">{f.message}</p>}
        {kin.length > 0 && <div className="mgh-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span>{v}</p>)}</div>}
      </div>
      {locale === "en" ? (
        <svg className="mgh-arcs" viewBox="0 0 100 200">
          {f.facts.map((x, i) => {
            const [r, fill, z] = arches[i];
            return (
              <g key={x.key} transform={near(z)}>
                <path id={`mgh-${x.key}`} d={`M${50 - r} 142A${r} ${r} 0 0 1 ${50 + r} 142`} fill="none" />
                <text fill={fill} textAnchor="middle"><textPath href={`#mgh-${x.key}`} startOffset="50%">{x.label} <tspan fontWeight="700">{x.value}</tspan></textPath></text>
              </g>
            );
          })}
        </svg>
      ) : f.facts.map((x, i) => {
        const [r, color] = arches[i];
        return <p key={x.key} className="mgh-arc" style={{ color }}>{around([x.label, ...x.value.split(" ")], r + 1.5).map(([w, a], n) => <span key={n} data-value={n ? "" : undefined} style={{ transform: `rotate(${a}deg) translateY(${-r - 1.5}cqw) translate(-50%, -50%)` }}>{w} </span>)}</p>;
      })}
      {f.photo
        ? <img className="mgh-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} />
        : <img className="mgh-sun" src={`${ART}/sun.webp`} width={389} height={311} alt="" />}
      {e && (
        <section>
          <h2>{e.title}</h2>
          <div>
            {(e.date || e.time) && <p>{e.date && <b>{e.date.day} {e.date.month}</b>}{e.time}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
