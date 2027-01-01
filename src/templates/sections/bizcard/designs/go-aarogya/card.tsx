/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const longest = (t: string) => t.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** First light over a hospital porch: the invitation stands in the clear sky, guests and thanks on the stone terrace. */
export function Card({ f, s, locale }: CardDesignProps) {
  const notes = [[s.hosts, f.owner], [s.chiefGuest, f.chiefGuest], [s.inauguratedBy, f.inauguration], [s.offer, f.offer]].filter(([, v]) => v);
  const line = f.tagline || f.message;
  return (
    <div className="aro" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={notes.length > 2 ? "" : undefined}>
      <img className="aro-art" src="/templates/bizcard/go-aarogya/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="aro-sky">
        {(f.logo || f.blessing) && <div className="aro-top">{f.logo && <span><img src={f.logo} alt="" /></span>}{f.blessing && <p>{f.blessing}</p>}</div>}
        <div>
          <p className="aro-ceremony">{f.ceremony}</p>
          <h1 className="aro-name" style={fit(longest(f.name), 9)}>{f.name}</h1>
          {f.category && <p className="aro-cat">{f.category}</p>}
          {line && <p className="aro-line">{line}</p>}
        </div>
        {(f.date || f.venue || f.address) && (
          <div className="aro-facts">
            {f.date && (
              <div>
                <p className="aro-big">{f.date.day} {f.date.month} {f.date.year}</p>
                <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="aro-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
      </div>
      {notes.length > 0 && <dl className="aro-stone">{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </div>
  );
}
