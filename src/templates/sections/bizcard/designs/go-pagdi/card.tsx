/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** A turban waits on its stand; the loose end of the cloth falls past the words like a margin. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const facts = !!(f.date || f.venue || f.address);
  const people = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest], [s.hosts, f.owner]].filter(([, v]) => v);
  return (
    <div className="pgd" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={people.length > 1 ? "" : undefined}>
      <img className="pgd-art" src="/templates/bizcard/go-pagdi/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.logo && <img className="pgd-logo" src={f.logo} alt="" />}
      <div className="pgd-text">
        <div>
          {f.blessing && <p className="pgd-blessing">{f.blessing}</p>}
          <p className="pgd-ceremony">{f.ceremony}</p>
          <h1 className="pgd-name" style={fit(f.name, 9)}>{f.name}</h1>
          {f.category && <p className="pgd-category">{f.category}</p>}
        </div>
        {facts && <div className="pgd-facts">
          {f.date && <div><p className="pgd-date">{f.date.day} {f.date.month} {f.date.year}</p><p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p></div>}
          {(f.venue || f.address) && <div>{f.venue && <p className="pgd-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
        </div>}
        {people.length > 0 && <div className="pgd-people">{people.map(([label, v]) => <p key={label}><i>{label}</i> {v}</p>)}</div>}
        {f.offer && <p className="pgd-offer">{s.offer}: {f.offer}</p>}
        {(line || !f.date) && <p className="pgd-line">{line || s.joinUs}</p>}
      </div>
    </div>
  );
}
