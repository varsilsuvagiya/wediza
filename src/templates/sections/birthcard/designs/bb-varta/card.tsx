/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** First page of a tale: the village stands up from the fold, the text is printed on the page in front of it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const kin = f.parents || f.grandparents;
  const body = f.message || f.facts.length > 0 || kin || e;
  return (
    <div className="vrt" lang={locale} data-long={`${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190 ? "" : undefined} data-full={f.grandparents && f.facts.length > 0 ? "" : undefined} data-short={body ? undefined : ""}>
      <img className="vrt-book" src="/templates/birthcard/bb-varta/book.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="vrt-bless">{f.blessing}</p>}
      <div className="vrt-page">
        <div className="vrt-head">
          <p className="vrt-once">{s.storyBegins}</p>
          <h1 className="vrt-name">{f.title}</h1>
          <p className="vrt-kicker">{f.kicker}</p>
          {f.born && <p className="vrt-born">{s.born} <b>{f.born.long}</b></p>}
        </div>
        {f.message && <p className="vrt-msg">{f.message}</p>}
        {(f.facts.length > 0 || kin) && (
          <div className="vrt-cols">
            {kin && (
              <div className="vrt-kin">
                {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
                {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
              </div>
            )}
            {f.facts.length > 0 && <dl>{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          </div>
        )}
        {e && (
          <div className="vrt-party">
            <h2>{e.title}</h2>
            <p>{(e.date || e.time) && <b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b>}</p>
            {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
