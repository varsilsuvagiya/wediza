/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** An eye-test chart: every line is one detail, set smaller than the line above it. */
export function Card({ f, s, locale }: CardDesignProps) {
  const words = f.name.split(/\s+/).filter(Boolean);
  const stacked = words.length <= 3 && words.every((w) => w.length <= 12);
  const date = f.date;
  const line = f.tagline || f.message;
  // After the bar: [size step, text]. Steps only go down.
  const rows = [
    date && [date.month, date.year].filter(Boolean).join(" "),
    date && [date.weekday, f.time].filter(Boolean).join(" · "),
    f.venue,
    f.address,
    line,
  ].filter((r): r is string => !!r);
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  return (
    <div className="njr" lang={locale} data-long={stacked ? undefined : ""} data-full={notes.length > 2 ? "" : undefined}>
      <img className="njr-art" src="/templates/bizcard/go-najar/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="njr-chart">
        {(f.logo || f.blessing) && <div className="njr-top">{f.logo && <img src={f.logo} alt="" />}{f.blessing && <p>{f.blessing}</p>}</div>}
        {stacked ? (
          <h1 className="njr-name">{words.map((w, i) => <span key={i} style={fit(w, [6, 7, 8][i] ?? 8)}>{w}{" "}</span>)}</h1>
        ) : <h1 className="njr-name"><span>{f.name}</span></h1>}
        {f.category && <p className="njr-cat">{f.category}</p>}
        <i className="njr-bar" />
        <p className="njr-ceremony" style={fit(f.ceremony, 13)}>{f.ceremony}</p>
        {date && <p className="njr-day" aria-hidden={false}>{date.day}</p>}
        {rows.length > 0 && <div className="njr-rows">{rows.map((r) => <p key={r}>{r}</p>)}</div>}
        {notes.length > 0 && <dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt> <dd>{v}</dd></div>)}</dl>}
      </div>
    </div>
  );
}
