/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { ReactNode } from "react";
import type { CardDesignProps } from "../../card";

const art = "/templates/birthcard/bb-parikatha/";
type Facts = { born: string; time: string; weight: string; length: string; parents: string; grandparents: string; girl: boolean };
type Tale = (f: Facts) => ReactNode[];

const ink = (v: string) => <b>{v}</b>;
/** A short value or label that must never break across two lines. */
const whole = (v: string) => <b className="pkt-whole">{v}</b>;
const elders = (v: string) => <span className="pkt-whole">{v}</span>;

/** The news as sentences. Each one is built only from what was given; the values are printed in red ink. */
const tale: Record<CardDesignProps["locale"], Tale> = {
  en: ({ born, time, weight, length, parents, grandparents, girl }) => {
    const her = girl ? "Her" : "His", she = girl ? "She" : "He", child = girl ? "daughter" : "son";
    return [
      born ? <>Born on {ink(born)}{time && <> at {whole(time)}</>}, our {child} has made our little world whole.</> : time && <>Our {child} was born at {whole(time)}.</>,
      weight ? <>{she} weighed {whole(weight)}{length && <> and measured {whole(length)}</>}.</> : length && <>{she} measured {whole(length)}.</>,
      parents && <>{her} proud parents are {ink(parents)}.</>,
      grandparents && <>{her} grandparents are {ink(grandparents)}.</>,
    ];
  },
  gu: ({ born, time, weight, length, parents, grandparents, girl }) => {
    const child = girl ? "અમારી દીકરીનો" : "અમારા દીકરાનો";
    return [
      born ? <>{ink(born)}ના રોજ{time && <> {whole(time)} વાગ્યે</>} {child} જન્મ થયો.</> : time && <>{whole(time)} વાગ્યે {child} જન્મ થયો.</>,
      weight ? <>જન્મ વખતે વજન {whole(weight)}{length ? <> અને લંબાઈ {whole(length)} હતી</> : " હતું"}.</> : length && <>જન્મ વખતે લંબાઈ {whole(length)} હતી.</>,
      parents && <>માતા-પિતા {ink(parents)}.</>,
      grandparents && <>{elders("દાદા-દાદી, નાના-નાની")} {ink(grandparents)}.</>,
    ];
  },
  hi: ({ born, time, weight, length, parents, grandparents, girl }) => {
    const child = girl ? "हमारी बेटी" : "हमारे बेटे";
    return [
      born ? <>{ink(born)} को{time && <> {whole(time)} पर</>} {child} का जन्म हुआ।</> : time && <>{whole(time)} पर {child} का जन्म हुआ।</>,
      weight ? <>जन्म के समय वज़न {whole(weight)}{length ? <> और लंबाई {whole(length)} थी</> : " था"}।</> : length && <>जन्म के समय लंबाई {whole(length)} थी।</>,
      parents && <>माता-पिता {ink(parents)}।</>,
      grandparents && <>{elders("दादा-दादी, नाना-नानी")} {ink(grandparents)}।</>,
    ];
  },
};

/** A page from an old book of tales: a painted square at the top left, the title beside it, the news as one paragraph below. */
export function Card({ f, locale }: CardDesignProps) {
  const e = f.event;
  const fact = (k: string) => f.facts.find((x) => x.key === k)?.value ?? "";
  const lines = tale[locale]({ born: f.born?.long ?? "", time: fact("time"), weight: fact("weight"), length: fact("length"), parents: f.parents, grandparents: f.grandparents, girl: f.gender === "girl" }).filter(Boolean);
  const open = !e && !f.message && lines.length < 2;
  return (
    <div className="pkt" lang={locale} data-open={open ? "" : undefined} data-long={f.message.length > 90 ? "" : undefined}>
      <img className="pkt-page" src={`${art}page.webp`} width={1080} height={2160} alt="" loading="eager" />
      <header className="pkt-head">
        <img className="pkt-square" src={`${art}square.webp`} width={840} height={840} alt="" loading="eager" />
        <div>
          {f.blessing && <p className="pkt-bless">{f.blessing}</p>}
          <p className="pkt-kicker">{f.kicker}</p>
          <h1 className="pkt-title">{f.title}</h1>
        </div>
      </header>
      <div className="pkt-text">
        <p className="pkt-tale">{lines.map((x, i) => <span key={i}>{i > 0 && " "}{x}</span>)}</p>
        {f.message && <p className="pkt-msg">{f.message}</p>}
        {e && (
          <section className="pkt-party">
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
            {(e.venue || e.address) && <p>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
