import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Chandni ("moonlight"): the invitation is written on a paper moon, two bulbuls sit under it; when and where are on the night paper. */
export function ChandniCard({ f, s, locale }: CardDesignProps) {
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  const name = (text: string, parents: string) => (
    <div>
      <h1 className="cnd-name" style={fit(text, locale === "en" ? 11 : 7)}>{text}</h1>
      {parents && <p className="cnd-parents">{parents}</p>}
    </div>
  );
  return (
    <div className="cnd" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cnd-art" src="/templates/ecard/ec-chandni/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="cnd-moon">
        {name(f.first, f.firstParents)}
        {f.second && <><p className="cnd-and">&amp;</p>{name(f.second, f.secondParents)}</>}
      </div>
      <div className="cnd-night">
        <div>
          <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.togetherInvite}</p>
          <h2 className="cnd-ceremony" style={fit(f.ceremony, 18)}>{f.ceremony}</h2>
        </div>
        {f.date && (
          <p className="cnd-date">
            <b>{f.date.day} {f.date.month} {f.date.year}</b>
            <span>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</span>
          </p>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="cnd-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="cnd-message">{f.message}</p>}
      </div>
    </div>
  );
}
