import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters that fit between the rods of the swing at full name size. */
const ROOM = { en: 7, gu: 5.1, hi: 4.5 };

/** A light box of cut paper: the couple's names sit on the swing, the date is on its seat, the place stands on the ground below. */
export function KaagazCard({ f, s, locale }: CardDesignProps) {
  const longest = f.second.length > f.first.length ? f.second : f.first;
  const size = fit(longest, ROOM[locale]);
  const date = f.date ? [f.date.day, f.date.month, f.date.year].join(" ") : "";
  const full = f.firstParents.length + f.secondParents.length > 75;
  const when = [f.date?.weekday, f.time].filter(Boolean).join(", ");
  return (
    <div className="kgz">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kgz-scene" src="/templates/ecard/ec-kaagaz/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="kgz-swing" data-full={full || undefined} style={size}>
        <p className="kgz-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
        <h2>{f.first}</h2>
        {f.firstParents && <p className="kgz-parents">{f.firstParents}</p>}
        {f.second && <h2>{f.second}</h2>}
        {f.secondParents && <p className="kgz-parents">{f.secondParents}</p>}
      </div>
      {date && <p className="kgz-seat">{date}</p>}
      {f.message && <p className="kgz-message" data-full={f.message.length > 90 || undefined}>{f.message}</p>}
      <div className="kgz-ground">
        {when && <p className="kgz-when">{when}</p>}
        {f.venue && <p className="kgz-venue" style={fit(f.venue, 32)}>{f.venue}</p>}
        {f.address && <p>{f.address}</p>}
        <p className="kgz-hosts">{f.hosts || s.youAreInvited}</p>
      </div>
    </div>
  );
}
