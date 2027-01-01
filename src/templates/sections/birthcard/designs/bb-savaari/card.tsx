/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";

/** Five cut paper animals climb a winding path to greet the baby. The elephant in front carries the parents' names. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, ride = f.parents.length > 0 && f.parents.length < 30;
  const bare = f.facts.length === 0 && !f.message && !f.grandparents && !e && ride === Boolean(f.parents);
  const long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  const born = f.born && <p className="svr-born"><span>{s.born}</span><b>{f.born.day}</b>{f.born.month}<br />{f.born.year}</p>;
  return (
    <div className="svr" lang={locale} data-long={long ? "" : undefined} data-rich={f.grandparents && e ? "" : undefined} data-bare={bare ? "" : undefined}>
      <img className="svr-bg" src="/templates/birthcard/bb-savaari/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="svr-sky">
        {f.blessing && <p className="svr-bless">{f.blessing}</p>}
        <p className="svr-kick">{f.kicker}</p>
      </div>
      <div className="svr-cloth">
        {ride ? <p><small>{s.parents}</small>{f.parents}</p> : (
          <svg viewBox="-10 -7 20 14" aria-hidden="true">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <ellipse key={a} cx="3.3" rx="2.3" ry="1" transform={`rotate(${a})`} fill={a % 90 ? "#2f6b4f" : "#b8431f"} />)}
            <circle r="1" fill="#ebbb4b" />{[-8, 8].map((x) => [-4.6, 4.6].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="0.7" fill="#b8431f" />))}
          </svg>
        )}
      </div>
      <h1 className="svr-name">{f.title}</h1>
      {!bare && born}
      <div className="svr-news">
        {bare && born}
        {f.facts.length > 0 && <dl>{f.facts.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
        {f.message && <p className="svr-note">{f.message}</p>}
        {f.parents && !ride && <p><span>{s.parents}</span> {f.parents}</p>}
        {f.grandparents && <p><span>{s.grandparents}</span> {f.grandparents}</p>}
        {e && (
          <div className="svr-slip"><section>
            <h2>{e.title}</h2>
            <div>
              {(e.date || e.time) && <p>{e.date && <b>{e.date.day} {e.date.month}</b>}{e.time}</p>}
              {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address}</p>}
            </div>
          </section></div>
        )}
      </div>
    </div>
  );
}
