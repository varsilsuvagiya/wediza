import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/ecard/ec-phulwari";

/** fit() as a style object (CSSProperties does not know custom properties). */
const sized = (text: string, room: number): CSSProperties => ({ ...fit(text, room) }) as CSSProperties;

/**
 * A two-page card. The checkbox is the only control: closed it lies over the whole cover, open it is the
 * "turn back" strip at the foot of the inner page. The page that is not showing is visibility: hidden.
 */
export function PhulwariCard({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const parents = [f.firstParents, f.secondParents];
  const photo = f.photos[0];
  const letters = [f.message, f.hosts, f.venue, f.address, ...parents].join("").length;
  const size = letters > 330 ? "s" : letters > 230 ? "m" : letters > 60 ? "l" : "xl";
  // One size for both names, so the longer one never makes its partner look more important.
  const nameFit = (room: number): CSSProperties => sized([...names].sort((a, b) => b.length - a.length)[0] ?? "", room);

  return (
    <div className="phw" data-l={locale} data-size={size}>
      <input className="phw-turn" type="checkbox" autoComplete="off" aria-label={s.open} />

      <div className="phw-page phw-inner">
        <img className="phw-art" src={`${ART}/inner.webp`} alt="" width={1000} height={2000} loading="eager" />
        <div className="phw-text">
          {photo ? (
            <div className="phw-photo">
              <img className="phw-pic" src={photo} alt="" width={360} height={400} loading="eager" />
              <img className="phw-frame" src={`${ART}/frame.webp`} alt="" width={447} height={497} loading="eager" />
            </div>
          ) : (
            <img className="phw-buta" src={`${ART}/buta.webp`} alt="" width={447} height={460} loading="eager" />
          )}

          <div className="phw-block">
            {f.hosts && <p className="phw-hosts">{f.hosts}</p>}
            <p className="phw-line">{f.hosts ? s.inviteLine : s.togetherInvite}</p>
            <p className="phw-ceremony" style={sized(f.ceremony, 20)}>{f.ceremony}</p>
          </div>

          <div className="phw-block" style={nameFit(locale === "en" ? 9.5 : 7.5)}>
            {names.map((name, i) => (
              <div key={i}>
                {i > 0 && <p className="phw-and" aria-hidden="true">&amp;</p>}
                <p className="phw-name">{name}</p>
                {(f.first ? parents[i] : parents[1]) && <p className="phw-parents">{f.first ? parents[i] : parents[1]}</p>}
              </div>
            ))}
          </div>

          {f.message && <p className="phw-message">{f.message}</p>}

          {f.date && (
            <div className="phw-block phw-when">
              <p className="phw-date">
                <span>{f.date.weekday}</span>
                <b>{f.date.day}</b>
                <span>{f.date.month} {f.date.year}</span>
              </p>
              {f.time && <p className="phw-time">{f.time}</p>}
            </div>
          )}

          {(f.venue || f.address) && (
            <div className="phw-block">
              {f.venue && <p className="phw-venue" style={sized(f.venue, 44)}>{f.venue}</p>}
              {f.address && <p className="phw-address">{f.address}</p>}
            </div>
          )}
        </div>
        <p className="phw-back" aria-hidden="true">
          <svg viewBox="0 0 24 12" width="24" height="12"><path d="M23 6H2M7 1 2 6l5 5" /></svg>
          {s.turn}
        </p>
      </div>

      <div className="phw-page phw-cover">
        <img className="phw-art" src={`${ART}/cover.webp`} alt="" width={1000} height={2000} loading="eager" fetchPriority="high" />
        <div className="phw-label">
          <p className="phw-c-ceremony" style={sized(f.ceremony, 18)}>{f.ceremony}</p>
          <p className="phw-c-names" style={nameFit(locale === "gu" ? 6.4 : locale === "hi" ? 5.9 : 7.7)}>
            {names.map((name, i) => (
              <span key={i}>
                {i > 0 && <i>&amp;</i>}
                <span>{name}</span>
              </span>
            ))}
          </p>
          {f.date && <p className="phw-c-date">{f.date.day} {f.date.month} {f.date.year}</p>}
          <p className="phw-open" aria-hidden="true">
            {s.open}
            <svg viewBox="0 0 24 12" width="24" height="12"><path d="M1 6h21M17 1l5 5-5 5" /></svg>
          </p>
        </div>
      </div>
    </div>
  );
}
