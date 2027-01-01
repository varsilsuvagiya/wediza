/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** Opening night over the city: fireworks in gold line, the announcement set like a poster, hard left. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const rows = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest], [s.hosts, f.owner]].filter(([, v]) => v);
  return (
    <div className="ats" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={rows.length > 1 ? "" : undefined}>
      <img className="ats-art" src="/templates/bizcard/go-atishbaji/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <img className="ats-logo" src={f.logo} alt="" />}
      <div className="ats-text">
        {f.blessing && <p className="ats-small">{f.blessing}</p>}
        <p className="ats-ceremony">{f.ceremony}</p>
        <h1 className="ats-name" style={fit(f.name, 8)}>{f.name}</h1>
        {f.category && <p className="ats-category">{f.category}</p>}
        {(f.date || f.venue || f.address) && (
          <div className="ats-facts">
            {f.date && (
              <div className="ats-when">
                <b>{f.date.day}</b>
                <p>{f.date.month} {f.date.year}<br />{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
              </div>
            )}
            {(f.venue || f.address) && <div className="ats-where">{f.venue && <p>{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
          </div>
        )}
        {f.offer && <p className="ats-offer"><i>{s.offer}</i> {f.offer}</p>}
        {rows.length > 0 && <dl className="ats-rows">{rows.map(([label, v]) => <div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}</dl>}
        {line && <p className="ats-small ats-line">{line}</p>}
      </div>
    </div>
  );
}
