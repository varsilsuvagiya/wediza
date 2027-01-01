/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** The town crier's drums: the title bursts from the beat, the name is on the skin, the date on a plate tied to the bowl. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const guests = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest]].filter(([, v]) => v);
  const host = f.owner ? [[s.hosts, f.owner]] : [];
  const people = guests.length ? guests : host; // the family moves to the left column when there are guests to name
  const parts = f.name.split(/\s+/), longest = parts.length < 4 ? parts.reduce((a, b) => (b.length > a.length ? b : a)) : f.name;
  const words = f.ceremony.split(/\s+/);
  return (
    <div className="ngd" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={guests.length ? "" : undefined}>
      <img className="ngd-art" src="/templates/bizcard/go-nagada/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ngd-head">
        {(f.logo || f.blessing) && (
          <div className="ngd-top">
            {f.logo && <img className="ngd-logo" src={f.logo} alt="" />}
            {f.blessing && <p>{f.blessing}</p>}
          </div>
        )}
        <p className="ngd-ceremony">{words.length === 2 ? words.map((w, i) => <span key={i} style={fit(w, 7)}>{w} </span>) : <span style={fit(f.ceremony, 7)}>{f.ceremony}</span>}</p>
      </div>
      <div className="ngd-skin">
        <h1 className="ngd-name" style={fit(longest, 8)}>{f.name}</h1>
        {f.category && <p className="ngd-category">{f.category}</p>}
      </div>
      {f.date && (
        <div className="ngd-plate">
          <p>{f.date.day} {f.date.month} {f.date.year}</p>
          <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
        </div>
      )}
      {f.offer && <p className="ngd-offer"><i>{s.offer}</i>{f.offer}</p>}
      <div className="ngd-foot">
        {(f.venue || f.address || line) && (
          <div className="ngd-place">
            {f.venue && <p className="ngd-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
            {line && <p className="ngd-line">{line}</p>}
            {guests.length > 0 && host.map(([label, v]) => <p key={label} className="ngd-line"><i>{label}</i>{v}</p>)}
          </div>
        )}
        {!f.venue && !f.address && !line && people.length === 0 && <p className="ngd-join">{s.joinUs}</p>}
        {people.length > 0 && <div className="ngd-people">{people.map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}</div>}
      </div>
    </div>
  );
}
