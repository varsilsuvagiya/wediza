/* Aasmani: the invitation is written on the sky-blue wall; below it a brass hoop with hydrangeas
   (scripts/render/ecard/ec-aasmani.py) holds the couple's initials. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

export function AasmaniCard({ f, s, locale }: CardDesignProps) {
  const en = locale === "en";
  const size = (t: string) => Array.from(new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(t)).length;
  // Short names share one line; long ones get a line each.
  const stacked = size(f.first) + size(f.second) > (en ? 15 : 11);
  const room = { en: 11, gu: stacked ? 8 : 5.8, hi: stacked ? 8 : 5.8 }[locale];
  const dense = [f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length > 260;
  const line = stacked ? "" : f.first + f.second;
  return (
    <div className={`as-card${en ? "" : " as-indic"}${stacked ? " as-stacked" : ""}${dense ? " as-dense" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="as-art" src="/templates/ecard/ec-aasmani/card.webp" alt="" width={1080} height={2160} loading="eager" />
      <div className="as-wall">
        <div>
          <p className="as-invite">{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
          <p className="as-ceremony" style={fit(f.ceremony, en ? 22 : 17)}>{f.ceremony}</p>
        </div>
        <div className="as-couple">
          <div className="as-person">
            <p className="as-name" style={fit(line || f.first, room)}>{f.first}</p>
            {f.firstParents && <p className="as-parents">{f.firstParents}</p>}
          </div>
          {f.first && f.second && <p className="as-and" aria-hidden="true">&amp;</p>}
          <div className="as-person">
            <p className="as-name" style={fit(line || f.second, room)}>{f.second}</p>
            {f.secondParents && <p className="as-parents">{f.secondParents}</p>}
          </div>
        </div>
        {f.date && (
          <p className="as-date">
            <span>{f.date.day} {f.date.month} {f.date.year}</span>
            <small>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</small>
          </p>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="as-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="as-message">{f.message}</p>}
      </div>
      <p className="as-initials" aria-hidden="true"><span>{f.initials[0]}</span><span>{f.initials[1]}</span></p>
    </div>
  );
}
