/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-udaan";
/** Words of the ticket. Weight travels as baggage and length as the seat; the proud parents are the ground crew. */
const words = {
  en: { pass: "Boarding pass", trip: "First journey", arrival: "Arrival", time: "Time", weight: "Baggage (weight)", length: "Seat (length)", crew: "Ground crew (parents)", family: "Grandparents", gate: "Next stop" },
  gu: { pass: "બોર્ડિંગ પાસ", trip: "પહેલી સફર", arrival: "આગમન", time: "સમય", weight: "સામાન (વજન)", length: "સીટ (લંબાઈ)", crew: "ગ્રાઉન્ડ ક્રૂ (માતા-પિતા)", family: "દાદા-દાદી, નાના-નાની", gate: "આગળનું સ્ટોપ" },
  hi: { pass: "बोर्डिंग पास", trip: "पहला सफ़र", arrival: "आगमन", time: "समय", weight: "सामान (वज़न)", length: "सीट (लंबाई)", crew: "ग्राउंड क्रू (माता-पिता)", family: "दादा-दादी, नाना-नानी", gate: "अगला पड़ाव" },
};

/** One tall boarding pass for the first journey: the title is the destination, the facts fill the grid, the stub keeps the photo or a tin aeroplane. */
export function Card({ f, s, locale }: CardDesignProps) {
  const w = words[locale], e = f.event, kin = [[w.crew, f.parents], [w.family, f.grandparents]].filter(([, v]) => v);
  const long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  const bare = f.facts.length === 0 && kin.length === 0 && !f.message;
  return (
    <div className="udn" lang={locale} data-long={long ? "" : undefined} data-bare={bare ? "" : undefined}>
      <img className="udn-bg" src={`${ART}/ticket.webp`} width={1080} height={2160} alt="" loading="eager" />
      <header>
        <p className="udn-pass">{w.pass}</p>
        <p className="udn-trip">{w.trip}</p>
        {f.blessing && <p className="udn-bless">{f.blessing}</p>}
      </header>
      <img className="udn-mark" src={`${ART}/mark.webp`} width={380} height={228} alt="" />
      <main>
        <p className="udn-kick">{f.kicker}</p>
        <h1>{f.title}</h1>
        {f.born && <p className="udn-born"><span>{w.arrival}</span><b>{f.born.day}</b> {f.born.month} {f.born.year}</p>}
        {f.facts.length > 0 && <div className="udn-facts">{f.facts.map((x) => <p key={x.key}><span>{w[x.key]}</span>{x.value}</p>)}</div>}
        {kin.length > 0 && <div className="udn-kin">{kin.map(([k, v]) => <p key={k}><span>{k}</span>{v}</p>)}</div>}
        {f.message && <p className="udn-note">{f.message}</p>}
      </main>
      <div className="udn-stub" data-event={e ? "" : undefined}>
        {f.photo
          ? <img className="udn-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} />
          : <img className="udn-plane" src={`${ART}/plane.webp`} width={620} height={595} alt="" />}
        {e ? (
          <section>
            <span>{w.gate}</span>
            <h2>{e.title}</h2>
            {(e.date || e.time) && <p className="udn-when">{e.date && <b>{e.date.day} {e.date.month}</b>} {e.time}</p>}
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>} {e.address}</p>}
          </section>
        ) : (
          <svg className="udn-route" viewBox="0 0 40 30" aria-hidden="true"><path d="M1 27C14 29 12 12 21 13S27 25 33 7" /><circle cx="34" cy="4.4" r="2.2" /></svg>
        )}
      </div>
    </div>
  );
}
