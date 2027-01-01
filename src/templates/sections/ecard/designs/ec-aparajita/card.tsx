import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Aparajita: butterfly-pea blooms whose blue runs into one wet wash. The names sit in the wet colour, the plain facts on dry paper below. */
export function AparajitaCard({ f, s, locale }: CardDesignProps) {
  const indic = locale !== "en";
  const both = `${f.first} & ${f.second}`;
  const stack = both.length > 20;
  const invite = f.hosts ? `${f.hosts} ${s.inviteLine}` : s.togetherInvite;
  const facts = f.venue.length + f.address.length + f.message.length;
  return (
    <div className="apj" lang={locale} data-full={facts > 170 || undefined} data-bare={facts === 0 || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="apj-art" src="/templates/ecard/ec-aparajita/paint.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="apj-wash">
        <div>
          <p>{invite}</p>
          <h2 className="apj-ceremony" style={fit(f.ceremony, 24)}>{f.ceremony}</h2>
        </div>
        <h1 className="apj-names" data-stack={stack || undefined} style={stack ? fit(f.first.length > f.second.length ? f.first : f.second, indic ? 9 : 13) : fit(both, indic ? 12 : 14)}>
          <span>{f.first}</span>{f.second && <> <span><i>&amp;</i> {f.second}</span></>}
        </h1>
        {(f.firstParents || f.secondParents) && (
          <div className="apj-parents">{f.firstParents && <p>{f.firstParents}</p>}{f.secondParents && <p>{f.secondParents}</p>}</div>
        )}
      </div>
      <div className="apj-foot">
        {f.date && (
          <div className="apj-when">
            <p className="apj-date">{f.date.day} {f.date.month} {f.date.year}</p>
            <p className="apj-time">{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p>
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="apj-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="apj-message">{f.message}</p>}
      </div>
    </div>
  );
}
