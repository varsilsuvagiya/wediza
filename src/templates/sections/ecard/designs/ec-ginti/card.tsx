import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/ecard/ec-ginti/";
const SEATS = 31;

/** Ginti ("counting"): a ring with a seat for every day of the month; stones fill it up to the day itself, a ruby. */
export function GintiCard({ f, s, locale }: CardDesignProps) {
  const [a, b] = f.initials;
  const photo = f.photos[0];
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  const wide = Math.max(f.first.length, f.second.length) > 9;
  // Without a readable day every seat is filled and no ruby is set.
  const day = Number.parseInt(f.date?.day ?? "", 10) || 0;
  const name = (text: string) => <h1 className="gnt-name" style={fit(text, wide ? 13 : 7)}>{text}</h1>;
  return (
    <div className="gnt" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"} data-wide={wide || undefined}>
      <div className="gnt-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo ?? `${ART}burst.webp`} alt="" width={900} height={810} loading="eager" fetchPriority="high" />
        {!photo && <p className="gnt-letters" aria-hidden="true"><span>{a}</span>{b && <><small>&amp;</small><span>{b}</span></>}</p>}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="gnt-base" src={`${ART}base.webp`} alt="" width={1080} height={1123} loading="eager" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="gnt-top" src={`${ART}top.webp`} alt="" width={1080} height={799} loading="eager" />
      <div className="gnt-stones" aria-hidden="true">
        {Array.from({ length: day || SEATS }, (_, i) => (
          <i key={i} data-day={i + 1 === day || undefined} style={{ "--a": `${(11 + (i * 338) / (SEATS - 1)).toFixed(2)}deg` } as CSSProperties} />
        ))}
      </div>

      {f.date ? (
        <div className="gnt-dial">
          <p className="gnt-day">{f.date.day}</p>
          <p className="gnt-month" style={fit(f.date.month, 9)}>{f.date.month}</p>
          <p className="gnt-year">{f.date.year}</p>
        </div>
      ) : (
        <p className="gnt-dial gnt-month">{s.engagement}</p>
      )}
      {f.date?.weekday && <p className="gnt-side" style={fit(f.date.weekday, 7)}>{f.date.weekday}</p>}
      {f.time && <p className="gnt-side gnt-right" style={fit(f.time, 7)}>{f.time}</p>}

      <div className="gnt-text">
        <div className="gnt-couple">
          <div>{name(f.first)}{f.firstParents && <p className="gnt-parents">{f.firstParents}</p>}</div>
          {f.second && <><p className="gnt-and">&amp;</p><div>{name(f.second)}{f.secondParents && <p className="gnt-parents">{f.secondParents}</p>}</div></>}
        </div>
        <div>
          <p>{f.hosts ? `${f.hosts} ${s.inviteLine}` : s.togetherInvite}</p>
          <h2 className="gnt-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</h2>
        </div>
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="gnt-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="gnt-message">{f.message}</p>}
      </div>
    </div>
  );
}
