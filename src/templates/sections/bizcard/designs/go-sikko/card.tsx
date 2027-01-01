/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import { fit } from "../../fields";
import type { CardDesignProps } from "../../card";

/** The title is struck round a gold coin; under it a second coin stands on its edge, When on one side and Where on the other. */
export function Card({ f, s, locale }: CardDesignProps) {
  const line = f.tagline || f.message;
  const people = [[s.inauguratedBy, f.inauguration], [s.chiefGuest, f.chiefGuest], [s.hosts, f.owner]].filter(([, v]) => v);
  const round = f.category.length > 0 && f.category.length <= 32; // longer ones go under the name
  return (
    <div className="skk" lang={locale} data-long={f.name.length > 26 ? "" : undefined} data-full={people.length > 1 ? "" : undefined}>
      <img className="skk-art" src="/templates/bizcard/go-sikko/scene.webp" width={1080} height={2160} alt="" loading="eager" />
      <svg className="skk-ring" viewBox="0 0 100 100" aria-hidden="true">
        <path id="skk-up" d="M21.6 48A28.4 28.4 0 0 1 78.4 48" fill="none" />
        <path id="skk-down" d="M17.2 48A32.8 32.8 0 0 0 82.8 48" fill="none" />
        <text className="skk-title" style={fit(f.ceremony, 15)}><textPath href="#skk-up" startOffset="50%" textAnchor="middle">{f.ceremony}</textPath></text>
        {round && <text className="skk-motto"><textPath href="#skk-down" startOffset="50%" textAnchor="middle">{f.category}</textPath></text>}
      </svg>
      <p className="skk-read">{f.ceremony}{round && `, ${f.category}`}</p>
      {f.logo && <img className="skk-logo" src={f.logo} alt="" />}
      <div className="skk-head">
        {f.blessing && <p className="skk-blessing">{f.blessing}</p>}
        <h1 className="skk-name" style={fit(f.name, 13)}>{f.name}</h1>
        {f.category && !round && <p className="skk-category">{f.category}</p>}
        {(line || !f.date) && <p className="skk-line">{line || s.joinUs}</p>}
      </div>
      {f.date && (
        <div className="skk-side skk-when">
          <i>{s.when}</i>
          <p className="skk-big">{f.date.day} {f.date.month}</p>
          <p>{f.date.year}, {f.date.weekday}</p>
          {f.time && <p>{f.time}</p>}
        </div>
      )}
      {(f.venue || f.address) && (
        <div className="skk-side skk-where">
          <i>{s.where}</i>
          {f.venue && <p className="skk-big">{f.venue}</p>}
          {f.address && <p>{f.address}</p>}
        </div>
      )}
      <div className="skk-foot">
        {f.offer && <p className="skk-offer">{s.offer}: {f.offer}</p>}
        {people.length === 0 && <p className="skk-welcome">{s.welcome}</p>}
        {people.map(([label, v]) => <p key={label}><i>{label}</i>{v}</p>)}
      </div>
    </div>
  );
}
