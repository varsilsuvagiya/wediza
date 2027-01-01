/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties, ReactNode } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/birthcard/bb-sasli";

type Room = { key: string; x: number; y: number; w: number; h: number; round?: boolean; body: ReactNode };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Outline of a dug-out room: a soft square with an uneven wall. `cut` makes it smaller on all sides. */
function wall({ x, y, w, h, round }: Room, seed: number, cut = 0, drop = 0) {
  const p = round ? 2 : 2 / 3.4, n = 56, pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = round ? 1 : p;
    const u = Math.sign(c) * Math.abs(c) ** k, v = Math.sign(s) * Math.abs(s) ** k;
    const wob = 1 + 0.012 * Math.sin(a * 3 + seed) + 0.01 * Math.sin(a * 7 + seed * 2.3);
    pts.push(`${r1(x + w / 2 + (w / 2 - cut) * u * wob)} ${r1(y + drop + h / 2 + (h / 2 - cut) * v * wob)}`);
  }
  return `M${pts.join("L")}Z`;
}

/** A rabbit family's burrow: each piece of news has a room, and rooms that have nothing to say are never dug. */
export function Card({ f, s, locale }: CardDesignProps) {
  const e = f.event, indic = locale !== "en", long = [f.message, f.parents, f.grandparents, e?.title, e?.venue, e?.address].join("").length > 200; // long texts: smaller type
  const lines = (t: string, room: number) => Math.ceil(t.length / room);
  const home = (
    f.photo
      ? <img className="ssl-photo" src={f.photo} alt={s.photo} style={{ objectPosition: f.photoPosition }} />
      : <img className="ssl-kit" src={`${ART}/kit.webp`} width={560} height={392} alt="" />
  );
  const rows: { need: number; rooms: { key: string; span: number; round?: boolean; body: ReactNode }[] }[] = [];
  rows.push({ need: long ? 24.5 : 27.5, rooms: [{ key: "title", span: 84, body: <><p className="ssl-kick">{f.kicker}</p><h1 className="ssl-name">{f.title}</h1></> }] });
  const bare = f.facts.length === 0 && !e && !f.parents && !f.grandparents && !f.message;
  const born = f.born && { key: "born", span: 47, body: <><p className="ssl-lab">{s.born}</p><p className="ssl-date"><b>{f.born.day}</b><span>{f.born.month} {f.born.year}</span></p></> };
  const nest = { key: "nest", span: f.photo ? 33 : 40, round: Boolean(f.photo), body: home };
  if (bare) { if (born) rows.push({ need: 32, rooms: [{ ...born, span: 64 }] }); rows.push({ need: 46, rooms: [{ ...nest, span: 88 }] }); }
  else rows.push({ need: long ? 25 : 30, rooms: [...(born ? [born] : []), nest] });
  if (f.facts.length) {
    const rooms: { key: string; span: number; body: ReactNode }[] = f.facts.map((x) => ({ key: x.key, span: 28.5, body: <><p className="ssl-lab">{x.label}</p><p className="ssl-fact" style={fit(x.value, 8)}>{x.value}</p></> }));
    if (rooms.length < 3) rooms.splice(1, 0, { key: "pantry", span: 28.5, body: <img className="ssl-carrots" src={`${ART}/carrots.webp`} width={300} height={210} alt="" /> });
    rows.push({ need: 15, rooms });
  }
  if (f.parents || f.grandparents || f.message) {
    const need = 6 + (f.parents ? 4.6 + 5.4 * lines(f.parents, 38) : 0) + (f.grandparents ? 5 + 5 * lines(f.grandparents, 42) : 0) + (f.message ? 1 + 5 * lines(f.message, 44) : 0);
    rows.push({ need: need * (indic ? 1.04 : 1), rooms: [{ key: "family", span: 88, body: <>
      {f.parents && <p><small>{s.parents}</small><b>{f.parents}</b></p>}
      {f.grandparents && <p><small>{s.grandparents}</small>{f.grandparents}</p>}
      {f.message && <p className="ssl-note">{f.message}</p>}
    </> }] });
  }
  if (e) {
    const need = 8 + 6.6 * lines(e.title, 30) + (e.date || e.time ? 5.4 : 0) + (e.venue ? 5.2 : 0) + (e.address ? 4.8 * lines(e.address, 42) : 0) + (long ? 1.5 : 0);
    rows.push({ need, rooms: [{ key: "party", span: 88, body: <>
      <h2>{e.title}</h2>
      {(e.date || e.time) && <p className="ssl-when">{[e.date && `${e.date.day} ${e.date.month}`, e.time].filter(Boolean).join(", ")}</p>}
      {(e.venue || e.address) && <p>{e.venue && <b>{e.venue}</b>}{e.address}</p>}
    </> }] });
  }
  // Dig: the free depth is shared out between the rows, rooms of one row get even gaps.
  const top = 50, gap = 2.6, free = 196.5 - top - gap * (rows.length - 1), sum = rows.reduce((t, r) => t + r.need, 0), k = Math.min(1.5, free / sum);
  const rooms: Room[] = [], halls: string[] = [`M50 44C48.6 47 51.4 49 50 ${top + 5}`];
  let y = top;
  rows.forEach((row, i) => {
    const h = row.need * k, w = row.rooms.reduce((t, r) => t + r.span, 0), space = (100 - w) / (row.rooms.length + 1), side = Math.min(space, 6), mid = row.rooms.length > 1 ? (100 - w - 2 * side) / (row.rooms.length - 1) : 0;
    let x = row.rooms.length > 1 ? side : (100 - w) / 2;
    const placed = row.rooms.map((r) => { const q: Room = { ...r, x, y, w: r.span, h }; if (r.round) { const d = Math.min(r.span, h); q.x = x + (r.span - d) / 2; q.w = d; q.y = y + (h - d) / 2; q.h = d; } x += r.span + mid; return q; });
    placed.slice(1).forEach((q, j) => { const a = placed[j]; halls.push(`M${r1(a.x + a.w - 4)} ${r1(y + h * 0.56)}L${r1(q.x + 4)} ${r1(y + h * 0.5)}`); });
    if (i) { const at = [50, 30, bare ? 60 : 77, 26, 72][i % 5]; halls.push(`M${at} ${r1(y - gap - 4)}C${at - 1.6} ${r1(y - 2)} ${at + 1.6} ${r1(y)} ${at} ${r1(y + 5)}`); }
    rooms.push(...placed); y += h + gap;
  });
  const hall = halls.join("");
  return (
    <div className="ssl" lang={locale} data-long={long ? "" : undefined} data-bare={bare ? "" : undefined}>
      <img className="ssl-bg" src={`${ART}/bg.webp`} width={1080} height={2160} alt="" loading="eager" />
      {f.blessing && <p className="ssl-bless">{f.blessing}</p>}
      <svg className="ssl-dig" viewBox="0 0 100 200" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
        <g fill="#8f6236" stroke="#8f6236" strokeWidth="1.1"><path d={hall} fill="none" strokeWidth="8.4" />{rooms.map((r, i) => <path key={r.key} d={wall(r, i * 2.1)} />)}</g>
        <g fill="#dcbd94"><path d={hall} fill="none" stroke="#dcbd94" strokeWidth="7" />{rooms.map((r, i) => <path key={r.key} d={wall(r, i * 2.1)} />)}</g>
        <g fill="#f8ead6"><path d={hall} fill="none" stroke="#f8ead6" strokeWidth="4.6" />{rooms.map((r, i) => <path key={r.key} d={wall(r, i * 2.1 + 0.4, 1.1, 0.7)} />)}</g>
      </svg>
      {bare && <img className="ssl-lamp" src={`${ART}/lamp.webp`} width={130} height={247} alt="" style={{ left: "20cqw", top: `${r1(rooms[rooms.length - 1].y + 0.6)}cqw`, width: "11cqw" }} />}
      {rooms.map((r) => <div key={r.key} className={`ssl-room ssl-${r.key}`} style={{ "--x": r1(r.x), "--y": r1(r.y), "--w": r1(r.w), "--h": r1(r.h) } as CSSProperties}>{r.body}</div>)}
    </div>
  );
}
