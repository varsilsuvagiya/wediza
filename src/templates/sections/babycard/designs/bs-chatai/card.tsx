import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** A picnic from above: the invitation lies on the folded cloth between the tiffin and the mangoes. */
export function Card({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const longest = names.reduce((a, b) => (b.length > a.length ? b : a), "");
  const text = [f.message, f.venue, f.address, f.hosts].join("").length;
  return (
    <div className="cht" data-long={text > 150 || undefined} data-bare={(!f.date && !f.venue) || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cht-scene" src="/templates/babycard/bs-chatai/scene.webp" alt="" width={1080} height={2160} loading="eager" />
      <div className="cht-cloth">
        <div>
          {f.blessing && <p className="cht-blessing">{f.blessing}</p>}
          <p>{s.joinUs}</p>
          <h1 style={fit(f.ceremony, locale === "en" ? 9.5 : 7.4)}>{f.ceremony}</h1>
        </div>
        <div>
          <p className="cht-honour">{f.honour}</p>
          <h2 style={fit(longest, 15)}>{names.map((name, i) => <span key={i}>{i > 0 && "& "}{name}</span>)}</h2>
        </div>
        {f.date ? (
          <div className="cht-date">
            <p>{f.date.weekday}{f.time && <><br />{f.time}</>}</p>
            <b>{f.date.day}</b>
            <p>{f.date.month}<br />{f.date.year}</p>
          </div>
        ) : (
          <p className="cht-save">{s.saveTheDate}</p>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="cht-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && text < 230 && <p>{f.message}</p>}
        {f.hosts && <p className="cht-hosts">{f.hosts}</p>}
      </div>
    </div>
  );
}
