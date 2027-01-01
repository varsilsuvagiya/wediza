import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** Rose petals fall into a silver bowl, as when gulkand is made. The names lead; the words follow the petals down. */
export function Card({ f, s, locale }: CardDesignProps) {
  const script = locale === "en" && /^[ -~]*$/.test(f.names) && Math.max(f.first.length, f.second.length) < 15;
  return (
    <div className="glk">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glk-art" src="/templates/babycard/bs-gulkand/bowl.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="glk-text" data-long={f.names.length > 34 || undefined} data-bare={!f.date || undefined}>
        <div>
          {f.blessing && <p className="glk-blessing">{f.blessing}</p>}
          {f.names && <p className="glk-honour">{f.honour}</p>}
          <div className="glk-names" data-script={script || undefined}>
            {f.first && <p style={size(f.first, 11)}>{f.first}</p>}
            {f.first && f.second && <span>&amp;</span>}
            {f.second && <p style={size(f.second, 11)}>{f.second}</p>}
          </div>
        </div>
        <div className="glk-event">
          <p>{s.joinUs}</p>
          <p className="glk-ceremony" style={size(f.ceremony, 14)}>{f.ceremony}</p>
          {f.message && f.message.length < 75 && <p className="glk-message">{f.message}</p>}
        </div>
        {f.date && (
          <div className="glk-date">
            <p>{f.date.weekday}</p>
            <p className="glk-day">{f.date.day} {f.date.month} {f.date.year}</p>
            {f.time && <p>{s.onwards(f.time)}</p>}
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="glk-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.hosts && <p className="glk-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
