/* Kurmai: the corner of a navy shawl worked in phulkari (scripts/render/ecard/ec-kurmai.py). The words stand on the plain
   cloth, ranged left along the stitched edge; a running stitch, its needle still in the thread, joins the two names. */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/ecard/ec-kurmai";
/** Letters that fit at full size. Both names share the size of the longer one. */
const ROOM = { en: 6, gu: 5, hi: 5 };

export function KurmaiCard({ f, s, locale }: CardDesignProps) {
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const words = [f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length;
  const when = f.date && [f.date.weekday, f.time].filter(Boolean).join(", ");
  return (
    <div className={`krm${locale === "en" ? "" : " krm-indic"}${words > 230 ? " krm-dense" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="krm-cloth" src={`${ART}/cloth.webp`} alt="" width={1200} height={2400} loading="eager" fetchPriority="high" />
      <div className="krm-words">
        <header>
          {f.hosts ? <p className="krm-hosts"><b>{f.hosts}</b><br />{s.inviteLine}</p> : <p className="krm-hosts">{s.youAreInvited}</p>}
          <p className="krm-ceremony" style={fit(f.ceremony, locale === "en" ? 15 : 12)}>{f.ceremony}</p>
        </header>
        <div className="krm-couple" style={fit(longest, ROOM[locale])}>
          {f.first && <h2 className="krm-name">{f.first}</h2>}
          {f.firstParents && <p className="krm-parents">{f.firstParents}</p>}
          {f.first && f.second && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="krm-needle" src={`${ART}/needle.webp`} alt="" width={1000} height={112} loading="eager" />
          )}
          {f.second && <h2 className="krm-name">{f.second}</h2>}
          {f.secondParents && <p className="krm-parents">{f.secondParents}</p>}
        </div>
        {f.message && <p className="krm-message">{f.message}</p>}
        {(f.date || f.venue || f.address) && (
          <div className="krm-facts">
            {f.date && <p className="krm-date">{f.date.day} {f.date.month} {f.date.year}</p>}
            {when && <p>{when}</p>}
            {f.venue && <p className="krm-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
