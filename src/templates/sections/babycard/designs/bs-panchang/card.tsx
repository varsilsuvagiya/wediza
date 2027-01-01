/* eslint-disable @next/next/no-img-element */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const DAY = 86_400_000;

/** The month of the event as weeks of day numbers (0 = empty), Sunday first. All in UTC, so server and browser agree. */
function monthGrid(isoDay: string) {
  const [y, m, day] = isoDay.slice(0, 10).split("-").map(Number);
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const weeks = Math.ceil((lead + days) / 7);
  return { day, cells: Array.from({ length: weeks * 7 }, (_, i) => (i >= lead && i < lead + days ? i - lead + 1 : 0)) };
}

/** A tear-off calendar leaf: the real month of the event, its day ringed in kumkum. */
export function Card({ f, s, locale }: CardDesignProps) {
  const grid = f.isoDay && f.date ? monthGrid(f.isoDay) : null;
  const tag = `${locale}-IN`;
  const weekday = new Intl.DateTimeFormat(tag, { weekday: "narrow", timeZone: "UTC" });
  const number = new Intl.NumberFormat(tag);
  const names = [f.first, f.second].filter(Boolean);
  const longest = names.reduce((a, b) => (b.length > a.length ? b : a), "");
  const long = f.address.length + f.venue.length > 60 || f.message.length > 90;
  return (
    <div className="pan" data-long={long || undefined} data-blank={!grid || undefined}>
      <img className="pan-scene" src="/templates/babycard/bs-panchang/scene.webp" alt="" width={1080} height={2160} loading="eager" />
      <div className="pan-leaf">
        {grid && f.date ? (
          <>
            <p className="pan-head">
              <b style={fit(f.date.month, 9)}>{f.date.month}</b>
              <span>{f.date.year}</span>
            </p>
            <div className="pan-grid" data-six={grid.cells.length > 35 || undefined} role="img" aria-label={`${f.date.weekday}, ${f.date.long}`}>
              {Array.from({ length: 7 }, (_, i) => <i key={`w${i}`}>{weekday.format(new Date(Date.UTC(2023, 0, 1) + i * DAY))}</i>)}
              {grid.cells.map((n, i) => (
                <span key={i} data-day={n === grid.day || undefined}>
                  {n === grid.day && <img src="/templates/babycard/bs-panchang/ring.webp" alt="" width={480} height={480} loading="eager" />}
                  {n > 0 && <b>{number.format(n)}</b>}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="pan-save">{s.saveTheDate}</p>
        )}
        <div className="pan-about">
          {f.blessing && <p className="pan-blessing">{f.blessing}</p>}
          <p className="pan-opening">{f.opening}</p>
          <h1 style={fit(f.ceremony, 15)}>{f.ceremony}</h1>
          <h2 style={fit(longest, 14)}>{names.map((name, i) => <span key={i}>{i > 0 && "& "}{name}</span>)}</h2>
          {f.message && <p className="pan-message">{f.message}</p>}
        </div>
        {(f.time || f.venue || f.address || f.hosts) && (
          <div className="pan-foot">
            {f.time && f.date && <p className="pan-time">{f.date.weekday}, {f.time}</p>}
            {f.venue && <p className="pan-venue">{f.venue}</p>}
            {f.address && <p>{f.address}</p>}
            {f.hosts && <p className="pan-hosts">{f.hosts}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
