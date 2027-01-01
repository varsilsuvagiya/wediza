import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/**
 * Mehfil: the instruments are ready and the stage light waits for the couple. Their names follow the upper edge of the
 * pool of light, like lettering over a proscenium; the facts are on the lacquered front of the stage.
 */
export function MehfilCard({ f, s, locale }: CardDesignProps) {
  const indic = locale !== "en";
  const count = (t: string) => Array.from(new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(t)).length;
  const pair = [f.first, f.second].filter(Boolean).join(" & ");
  const two = count(pair) > (indic ? 13 : 20);
  const lines = two ? [f.first, `& ${f.second}`] : [pair];
  // Letters share one size, chosen so the longer line fills its arc.
  const size = Math.min(two ? 116 : 150, (indic ? 1300 : 1660) / Math.max(...lines.map(count), 1));
  const step = size * (indic ? 1.3 : 1.12);
  const top = size * (indic ? 1.15 : 0.95);
  const [bow, sag] = indic ? [1400, 71] : [900, 115]; // gentler for Gujarati and Hindi, so joined letters stay joined
  const words = [f.firstParents, f.secondParents, f.message].join("").length;
  return (
    <div className="mhf" lang={locale} data-fill={words > 210 ? "full" : words ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mhf-art" src="/templates/ecard/ec-mehfil/card.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="mhf-wall">
        <h1 className="mhf-names">
          <svg viewBox={`0 0 1000 ${Math.round(top + (lines.length - 1) * step + sag + 20)}`} role="img" aria-label={pair}>
            {lines.map((line, i) => (
              <g key={line}>
                <path id={`ec-mehfil-arc${i}`} d={`M60 ${top + i * step + sag} A ${bow} ${bow} 0 0 1 940 ${top + i * step + sag}`} fill="none" />
                <text fontSize={size} textAnchor="middle"><textPath href={`#ec-mehfil-arc${i}`} startOffset="50%">{line}</textPath></text>
              </g>
            ))}
          </svg>
        </h1>
        {(f.firstParents || f.secondParents) && <div className="mhf-parents"><p>{f.firstParents}</p><p>{f.secondParents}</p></div>}
        <div className="mhf-call">
          <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.togetherInvite}</p>
          <h2 style={fit(f.ceremony, 17)}>{f.ceremony}</h2>
        </div>
        {f.message && <p className="mhf-message">{f.message}</p>}
      </div>
      <div className="mhf-stage">
        {f.date && <div><h3>{f.date.day} {f.date.month} {f.date.year}</h3><p>{[f.date.weekday, f.time].filter(Boolean).join(", ")}</p></div>}
        {(f.venue || f.address) && <div><h3 style={fit(f.venue, 15)}>{f.venue}</h3><p>{f.address}</p></div>}
      </div>
    </div>
  );
}
