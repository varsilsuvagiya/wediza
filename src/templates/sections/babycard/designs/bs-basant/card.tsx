import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** Amaltas above, palash below, and air between them: big loose names, then date and place in two columns. */
export function Card({ f, s, locale }: CardDesignProps) {
  const script = locale === "en" && /^[ -~]*$/.test(f.names) && Math.max(f.first.length, f.second.length) < 12;
  const long = f.names.length > 34;
  return (
    <div className="bsn">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bsn-art" src="/templates/babycard/bs-basant/trees.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="bsn-head">
        {f.blessing && <p>{f.blessing}</p>}
        <p>{f.opening}</p>
      </div>
      <div className="bsn-text" data-long={long || undefined} data-bare={!f.date || undefined}>
        <p className="bsn-ceremony" style={size(f.ceremony, 15)}>{f.ceremony}</p>
        {f.names && (
          <div className="bsn-names" data-script={script || undefined}>
            {f.first && <p style={size(f.first, 9)}>{f.first}</p>}
            {f.second && <p style={size(f.second, 9)}>{f.first && <span>&amp; </span>}{f.second}</p>}
          </div>
        )}
        {f.message && f.message.length < 75 && <p className="bsn-message">{f.message}</p>}
        {(f.date || f.venue || f.address) && (
          <div className="bsn-facts">
            {f.date && (
              <div>
                <p className="bsn-big">{f.date.day} {f.date.month}</p>
                <p>{f.date.weekday}, {f.date.year}</p>
                {f.time && <p>{s.onwards(f.time)}</p>}
              </div>
            )}
            {(f.venue || f.address) && (
              <div>
                {f.venue && <p className="bsn-big">{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
              </div>
            )}
          </div>
        )}
        {f.hosts && <p className="bsn-hosts">{s.hosts} {f.hosts}</p>}
      </div>
    </div>
  );
}
