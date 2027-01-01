/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

const ART = "/templates/birthcard/bb-akshar";

/** The two lines of the announcement, each as large as the card allows ("It's a / Boy!", "દીકરાનું / આગમન", "बेटे का / आगमन"). */
const lines = (title: string) => {
  const at = title.lastIndexOf(" ");
  return [title.slice(0, at), title.slice(at + 1)];
};

/** Nothing but letters: the announcement in silver foil, the day of birth pressed blind into the black paper behind it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const dense = [f.parents, f.grandparents, f.message, e?.venue, e?.address].join("").length > 190;
  return (
    <div className="aks" lang={locale} data-full={f.grandparents && e ? "" : undefined} data-long={dense ? "" : undefined}>
      <img className="aks-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      {f.born && <span className="aks-blind" aria-hidden>{f.born.day}</span>}
      <p className="aks-kicker"><span>{f.kicker}</span>{f.blessing && <span>{f.blessing}</span>}</p>
      <h1 className="aks-name">{lines(f.title).map((x, i) => <span key={x}>{i > 0 && " "}{x}</span>)}</h1>
      <div className="aks-foot">
        {(f.message || e) && (
          <div className="aks-side">
            {f.message && <p className="aks-msg">{f.message}</p>}
            {e && (
              <section className="aks-party">
                <h2>{e.title}</h2>
                {(e.date || e.time) && <p>{e.date && <b>{e.date.day} {e.date.month}</b>}{e.time && <b>{e.time}</b>}</p>}
                {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address && <span>{e.address}</span>}</p>}
              </section>
            )}
          </div>
        )}
        <div className="aks-facts">
          {f.born && <p className="aks-born"><span>{s.born}</span><b>{f.born.day}</b><span>{f.born.month} {f.born.year}</span></p>}
          {f.facts.length > 0 && <dl>{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
          {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
        </div>
      </div>
    </div>
  );
}
