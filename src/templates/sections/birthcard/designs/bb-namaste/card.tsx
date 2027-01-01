import type { CardDesignProps } from "../../card";

/** The baby's first words to everybody, as large as the poster allows. English breaks the word; Gujarati and Hindi words stay whole. */
const GREETING = { en: ["Nama", "ste,", "world"], gu: ["નમસ્તે,", "દુનિયા"], hi: ["नमस्ते,", "दुनिया"] };

export function Card({ f, s, locale }: CardDesignProps) {
  const long = [f.message, f.parents, f.event?.venue, f.event?.address].join("").length > 170;
  const e = f.event;
  return (
    <div className="nms" lang={locale} data-long={long ? "" : undefined} data-sparse={!e && !f.parents && !f.message ? "" : undefined}>
      <div className="nms-top">
        {f.blessing && <p className="nms-bless">{f.blessing}</p>}
        <p className="nms-hello">{GREETING[locale].map((w, i, all) => <span key={w}>{w}{i === all.length - 1 && <i aria-hidden />}</span>)}</p>
      </div>
      <div className="nms-low">
        <div className="nms-head">
          <p className="nms-kicker">{f.kicker}</p>
          <p className="nms-name">{f.title}</p>
        </div>
        <div className="nms-grid">
          {f.born && (
            <div>
              <b>{s.born}</b>
              <p className="nms-big">{f.born.day} {f.born.month}</p>
              <p className="nms-year">{f.born.year}</p>
            </div>
          )}
          {f.facts.length > 0 && <dl>{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          {f.message && <p className="nms-message">{f.message}</p>}
          {(f.parents || f.grandparents) && (
            <div>
              {f.parents && <p><b>{s.parents}</b>{f.parents}</p>}
              {f.grandparents && <p><b>{s.grandparents}</b>{f.grandparents}</p>}
            </div>
          )}
          {e && (
            <div>
              <b>{e.title}</b>
              {(e.date || e.time) && <p>{e.date && <strong>{e.date.day} {e.date.month}</strong>}{e.date && e.time && ", "}{e.time && <span className="nms-time">{s.onwards(e.time)}</span>}</p>}
              {e.venue && <p>{e.venue}</p>}
              {e.address && <p>{e.address}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
