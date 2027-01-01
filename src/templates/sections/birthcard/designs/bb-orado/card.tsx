/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const turn = (deg: number, r: number) => `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(2)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(2)}`;
const ticks = (n: number, r0: number, r1: number, from = 0, to = 360) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / n).map((a) => `M${turn(a, r0)}L${turn(a, r1)}`).join("");

/** The baby's room. What hangs on the wall tells the facts: a clock set to the time of birth, a hanging scale, a growth chart, the framed photo or moon. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event;
  const fact = (key: string) => f.facts.find((x) => x.key === key);
  const weight = fact("weight"), length = fact("length");
  const kilos = Number.parseFloat(weight?.value ?? "");
  const needle = 200 + Math.min(Math.max(Number.isFinite(kilos) ? kilos : 3, 0), 10) * 32;
  return (
    <div className="ord" lang={locale} data-long={`${f.message}${f.parents}${e?.venue}${e?.address}`.length > 190 ? "" : undefined} data-full={f.grandparents ? "" : undefined} data-chart={length ? "" : undefined}>
      <img className="ord-room" src="/templates/birthcard/bb-orado/room.webp" width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="ord-bless">{f.blessing}</p>}
      <div className="ord-wall">
        {f.clock && (
          <div className="ord-clock">
            <svg viewBox="-50 -50 100 100" aria-hidden>
              <circle r="48" fill="#b9814a" /><circle r="48" fill="none" stroke="#7a4b22" strokeWidth="1.6" /><circle r="40.5" fill="#fff3dc" stroke="#7a4b22" strokeWidth="1.4" />
              <path d={ticks(60, 35.5, 37.5)} stroke="#22384f" strokeWidth="0.8" /><path d={ticks(12, 31.5, 37.5)} stroke="#22384f" strokeWidth="2.6" strokeLinecap="round" />
              <path d={`M0 0L${turn(f.clock.h * 30 + f.clock.m / 2, 19)}`} stroke="#22384f" strokeWidth="4.6" strokeLinecap="round" />
              <path d={`M0 0L${turn(f.clock.m * 6, 29)}`} stroke="#22384f" strokeWidth="3" strokeLinecap="round" /><circle r="3.6" fill="#b7542d" />
            </svg>
            <p>{f.bornTime}</p>
          </div>
        )}
        <div className="ord-frame">
          {f.photo ? <img src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} /> : (
            <svg viewBox="-50 -60 100 120" aria-hidden><rect x="-50" y="-60" width="100" height="120" fill="#22384f" /><path d="M12-34a34 34 0 1 0 24 48A28 28 0 1 1 12-34Z" fill="#f2b95e" /><path d="m22-22 3.4 7.6 8.2.9-6.1 5.6 1.7 8.1L22-4l-7.2 4.2 1.7-8.1-6.1-5.6 8.2-.9ZM-26-44l1.8 4 4.3.5-3.2 3 .9 4.2-3.8-2.1-3.8 2.1.9-4.2-3.2-3 4.3-.5Z" fill="#fff3dc" /></svg>
          )}
        </div>
        {weight && (
          <div className="ord-scale">
            <svg viewBox="-50 -66 100 116" aria-hidden>
              <path d="M0-66V-52" stroke="#d9b36a" strokeWidth="2.4" /><circle cy="-51" r="5" fill="none" stroke="#d9b36a" strokeWidth="2.6" />
              <circle r="46" fill="#f2b95e" /><circle r="46" fill="none" stroke="#a8702a" strokeWidth="1.6" /><circle r="38" fill="#fff3dc" stroke="#a8702a" strokeWidth="1.2" />
              <path d={ticks(50, 32, 35, 200, 520)} stroke="#22384f" strokeWidth="0.8" /><path d={ticks(10, 28.5, 35, 200, 520)} stroke="#22384f" strokeWidth="2.2" strokeLinecap="round" />
              <path d={`M${turn(needle + 180, 8)}L${turn(needle, 28)}`} stroke="#b7542d" strokeWidth="3.4" strokeLinecap="round" /><circle r="4.4" fill="#22384f" />
            </svg>
            <p>{weight.value}</p>
          </div>
        )}
      </div>
      {length && (
        <div className="ord-chart">
          <svg viewBox="0 0 20 110" preserveAspectRatio="none" aria-hidden><path d={Array.from({ length: 27 }, (_, i) => `M0 ${4 + i * 4}H${i % 5 === 1 ? 9 : 4.5}`).join("")} stroke="#22384f" strokeWidth="0.7" /></svg>
          <p><b style={fit(length.value, 5)}>{length.value}</b></p>
        </div>
      )}
      <div className="ord-text">
        <p className="ord-kicker">{f.kicker}</p>
        <h1 className="ord-name">{f.title}</h1>
        {f.born && <p className="ord-born">{s.born} <b>{f.born.long}</b></p>}
        {f.message && <p className="ord-msg">{f.message}</p>}
        {(f.parents || f.grandparents) && (
          <div className="ord-kin">
            {f.parents && <p><span>{s.parents}</span><b>{f.parents}</b></p>}
            {f.grandparents && <p><span>{s.grandparents}</span><b>{f.grandparents}</b></p>}
          </div>
        )}
      </div>
      {e && (
        <div className="ord-floor">
          <h2>{e.title}</h2>
          {(e.date || e.time) && <p><b>{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</b></p>}
          {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.venue && e.address && ", "}{e.address}</p>}
        </div>
      )}
    </div>
  );
}
