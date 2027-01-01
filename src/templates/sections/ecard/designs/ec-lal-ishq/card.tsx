import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Lal Ishq: crimson velvet held by a wide satin ribbon. The names are on the ribbon, the couple's initials in the wax seal, every line ranged right of the rose. */
export function LalIshqCard({ f, s, locale }: CardDesignProps) {
  const indic = locale !== "en";
  const both = `${f.first} & ${f.second}`;
  const stack = both.length > 20;
  const invite = f.hosts ? `${f.hosts} ${s.inviteLine}` : s.togetherInvite;
  const seal = [f.initials[0], f.initials[1]].filter(Boolean).join("\u2009");
  const long = f.venue.length + f.address.length > 70;
  return (
    <div className="lis" lang={locale} data-long={long || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lis-art" src="/templates/ecard/ec-lal-ishq/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <svg className="lis-seal" viewBox="0 0 96 96" aria-hidden="true">
        <g textAnchor="middle" fontSize={indic ? 25 : 31}>
          <text x="47.1" y={indic ? 55.2 : 57.4} fill="#f6a9ae" fillOpacity="0.9">{seal}</text>
          <text x="49" y={indic ? 57.2 : 59.4} fill="#22010a">{seal}</text>
          <text x="48" y={indic ? 56.2 : 58.4} fill="#a82236">{seal}</text>
        </g>
      </svg>
      <div className="lis-top" data-long={f.message.length > 90 || undefined}>
        <p>{invite}</p>
        <h2 className="lis-ceremony" style={fit(f.ceremony, 16)}>{f.ceremony}</h2>
        {f.message && <p className="lis-message">{f.message}</p>}
      </div>
      <div className="lis-ribbon">
        <h1 className="lis-names" data-stack={stack || undefined} style={stack ? fit(f.first.length > f.second.length ? f.first : f.second, indic ? 9 : 14) : fit(both, indic ? 12 : 14)}>
          <span>{f.first}</span>{f.second && <> <span><i>&amp;</i> {f.second}</span></>}
        </h1>
        {(f.firstParents || f.secondParents) && (
          <div className="lis-parents">{f.firstParents && <p>{f.firstParents}</p>}{f.secondParents && <p>{f.secondParents}</p>}</div>
        )}
      </div>
      <div className="lis-foot">
        {f.date && (
          <div>
            <p className="lis-date">{f.date.day} {f.date.month} {f.date.year}</p>
            <p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="lis-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
