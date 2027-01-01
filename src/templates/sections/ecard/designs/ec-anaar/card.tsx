import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit on the band at full size: both names on one line, or one name per line. */
const LINE = { en: 14, gu: 12, hi: 12 };
const ROW = { en: 15, gu: 13, hi: 13 };

/** The names are engraved in a gold band that is tied round a pomegranate bough. */
export function AnaarCard({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const both = names.join(" & ");
  const stacked = Number(fit(both, LINE[locale])["--fit"]) < (locale === "en" ? 0.72 : 0.82);
  const longest = names.reduce((a, n) => (n.length > a.length ? n : a), "");
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  const parents = [f.firstParents, f.secondParents].filter(Boolean);
  const full = f.message.length + f.venue.length + f.address.length + parents.join("").length > 230;
  return (
    <div className="anr" data-full={full || undefined} data-few={(!f.venue && !f.message) || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="anr-scene" src="/templates/ecard/ec-anaar/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <header>
        {f.hosts ? <p><b>{f.hosts}</b><br />{s.inviteLine}</p> : <p>{s.youAreInvited}</p>}
        <p className="anr-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
      </header>
      <h2 data-stacked={stacked || undefined} style={stacked ? fit(longest, ROW[locale]) : fit(both, LINE[locale])}>
        <span>{names[0]}</span>
        {names[1] && <>{" "}<span><i>&amp;</i> {names[1]}</span></>}
      </h2>
      <div className="anr-facts">
        {parents.length > 0 && <div className="anr-parents">{parents.map((p) => <p key={p}>{p}</p>)}</div>}
        {f.date && (
          <div>
            <p className="anr-date">{f.date.day} {f.date.month} {f.date.year}</p>
            {when && <p className="anr-when">{when}</p>}
          </div>
        )}
        {(f.venue || f.address) && (
          <div>
            {f.venue && <p className="anr-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
        {f.message && <p className="anr-message">{f.message}</p>}
      </div>
    </div>
  );
}
