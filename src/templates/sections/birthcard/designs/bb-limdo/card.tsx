/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-limdo";
/** The note beside the single leaf, as under a botanical drawing. */
const NEEM = { en: "Neem", gu: "લીમડો", hi: "नीम" };

/** A neem toran over the door; the news is set below it like the text of a botanical plate. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const family = [[s.parents, f.parents], [s.grandparents, f.grandparents]].filter(([, v]) => v);
  const dense = [f.parents, f.grandparents, f.message, e?.venue, e?.address].join("").length > 190;
  const full = Boolean(f.grandparents && e);
  return (
    <div className="lmd" lang={locale} data-long={dense ? "" : undefined} data-full={full ? "" : undefined} data-open={!e && family.length === 0 ? "" : undefined}>
      <img className="lmd-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="lmd-bless">{f.blessing}</p>}
      <header>
        <p className="lmd-kicker">{f.kicker}</p>
        <h1 className="lmd-name">{f.title}</h1>
        {f.born && <p className="lmd-born">{s.born} <b>{f.born.long}</b></p>}
      </header>
      {f.facts.length > 0 && <dl className="lmd-facts">{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
      {family.length > 0 && <div className="lmd-kin">{family.map(([k, v]) => <p key={k}><span>{k}</span>{v}</p>)}</div>}
      {f.message && <p className="lmd-msg">{f.message}</p>}
      {e && (
        <section className="lmd-party">
          <h2>{e.title}</h2>
          <div>
            {(e.date || e.time) && <p className="lmd-when">{e.date && <b>{e.date.day} {e.date.month}</b>}{e.time && <span>{e.time}</span>}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address && <span>{e.address}</span>}</p>}
          </div>
        </section>
      )}
      <figure className="lmd-fig" aria-hidden>
        <img src={`${ART}/leaf.webp`} width={540} height={220} alt="" />
        <figcaption>{NEEM[locale]}, <i lang="la">Azadirachta indica</i></figcaption>
      </figure>
    </div>
  );
}
