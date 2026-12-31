// The other pictures of the Gaja design: flower garlands, canopy, carpet, brocade, paper, parasol. All drawn here, as SVG.
import * as E from "./elephant.mjs";
const { INK, GOLD, flower, cubic, defs } = E;
const IVORY = "#fff4dc", CRIMSON = "#9d0f2c";
const f = (n) => Math.round(n * 100) / 100;
const dot = (x, y, r, fill, o = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${o}/>`;
const path = (d, fill, o = "") => `<path d="${d}" fill="${fill}" ${o}/>`;
const stroke = (d, col, w, o = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const out = (w, h, u, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * u)}" height="${Math.round(h * u)}" viewBox="0 0 ${w} ${h}">${defs}${inner}</svg>`;

/** a ruffled flower: scalloped rings */
function bloom(x, y, r, tones, turn = 0) {
  let s = "";
  tones.forEach((col, i) => {
    const R = r * (1 - i * 0.28), n = 11 - i * 2;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + i * 0.4 + turn; s += dot(x + Math.cos(a) * R * 0.66, y + Math.sin(a) * R * 0.66, R * 0.38, col, `stroke="#8a2a10" stroke-opacity=".35" stroke-width=".5"`); }
    s += dot(x, y, R * 0.66, col);
  });
  return s + dot(x, y, r * 0.16, "#ffd77a");
}
const marigold = (x, y, r, t) => bloom(x, y, r, ["#e05c0a", "#f47f0c", "#ffa31c"], t);
const rose = (x, y, r, t) => bloom(x, y, r, ["#8c0b28", "#b8163a", "#d8335a"], t);
const jasmine = (x, y, r, t) => Array.from({ length: 5 }, (_, k) => { const a = (k / 5) * Math.PI * 2 + t; return dot(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, "#fffaf0", `stroke="#b59a6a" stroke-width=".6"`); }).join("") + dot(x, y, r * 0.3, GOLD);
const leafAt = (x, y, deg, l, col = "#2f6b3a") => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)})">${path(`M0 0C${l * 0.3} ${-l * 0.34} ${l * 0.75} ${-l * 0.26} ${l} 0C${l * 0.75} ${l * 0.26} ${l * 0.3} ${l * 0.34} 0 0Z`, col, `stroke="#173f22" stroke-width=".7"`)}${stroke(`M2 0H${l * 0.8}`, "#9cc07a", 0.6)}</g>`;

/** a thick garland along a chain of cubics: leaves beneath, marigold, jasmine and roses in turn */
function garland(curves, r = 10.5) {
  const pts = [];
  for (const c of curves) for (let i = pts.length ? 1 : 0; i <= 120; i++) pts.push(cubic(c, i / 120));
  const step = r * 1.24, at = [];
  let acc = step;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
    acc += d;
    if (acc >= step) { acc -= step; at.push([bx, by, (Math.atan2(by - ay, bx - ax) * 180) / Math.PI]); }
  }
  let s = stroke("M" + pts.map((p) => p.map(f).join(" ")).join("L"), "#a9761c", 3);
  at.forEach(([x, y, a], i) => { if (i % 2 === 0) s += leafAt(x, y, a + 122, r * 2.3) + leafAt(x, y, a - 112, r * 2, "#417f43"); });
  at.forEach(([x, y], i) => { s += i % 4 === 2 ? rose(x, y, r, i) : i % 4 === 0 ? jasmine(x, y, r * 0.9, i) + jasmine(x, y, r * 0.5, i + 1) : marigold(x, y, r, i); });
  return s;
}

/** half of the arch for a tall screen: board x 0..200, y 125..555. It starts at the trunk tip and ends at the top centre. */
export const garlandTall = (u) => out(200, 430, u, `<g transform="translate(0 -125)">${garland([[[179, 531], [120, 488], [20, 478], [22, 340]], [[22, 340], [24, 218], [100, 151], [198, 150]]])}</g>`);
/** the same for a wide screen: board x 220..400, y 30..280 */
export const garlandWide = (u) => out(180, 250, u, `<g transform="translate(-220 -30)">${garland([[[270, 262], [224, 190], [262, 52], [392, 52]]])}</g>`);

/** the flowers where the two halves meet, with three hanging strings: 60 x 92 */
export function knot(u) {
  let s = "";
  for (const [x, n, k] of [[18, 4, 0], [30, 6, 1], [42, 4, 0]]) {
    s += stroke(`M${x} 20v${n * 9}`, "#a9761c", 1.4);
    for (let i = 0; i < n; i++) s += i % 2 === k ? jasmine(x, 30 + i * 9, 5, i) : marigold(x, 30 + i * 9, 5.4, i);
    s += path(`M${x - 4} ${36 + n * 9}C${x - 4} ${28 + n * 9} ${x + 4} ${28 + n * 9} ${x + 4} ${36 + n * 9}Z`, "url(#gold)", `stroke="${INK}" stroke-width=".8"`);
  }
  for (const [x, a] of [[24, 150], [36, 30]]) s += leafAt(x, 20, a, 22);
  return out(60, 92, u, s + rose(30, 20, 17, 0.3));
}

/** the valance of a royal canopy, repeats every 390 sideways */
export function canopy(u) {
  let s = `<rect x="-5" y="0" width="400" height="24" fill="url(#silk)"/>`;
  for (let i = -1; i <= 10; i++) {
    const x = i * 39;
    s += path(`M${x} 22C${x + 2} 40 ${x + 14} 42 ${x + 19.5} 50C${x + 25} 42 ${x + 37} 40 ${x + 39} 22Z`, i % 2 ? CRIMSON : "#7c0820", `stroke="${GOLD}" stroke-width="2.2"`);
    s += flower(x + 19.5, 31, 4.6, IVORY, GOLD);
    s += stroke(`M${x + 19.5} 50v3`, GOLD, 1.2) + dot(x + 19.5, 55, 2.6, GOLD) + dot(x, 25, 3, IVORY);
  }
  s += `<rect x="-5" y="14" width="400" height="9" fill="url(#gold)"/><rect x="-5" y="3" width="400" height="2" fill="${GOLD}"/>`;
  for (let i = 0; i <= 60; i++) s += dot(i * 6.5, 18.5, 1.6, "#7c0820");
  return out(390, 60, u, s);
}

/** the red carpet the elephants stand on, repeats every 390 sideways */
export function carpet(u) {
  let s = `<rect x="-5" y="6" width="400" height="42" fill="url(#silk)"/><rect x="-5" y="6" width="400" height="5" fill="url(#gold)"/><rect x="-5" y="15" width="400" height="1.6" fill="${GOLD}"/><rect x="-5" y="40" width="400" height="1.6" fill="${GOLD}"/>`;
  for (let i = 0; i <= 10; i++) s += flower(i * 39, 28, 6.4, GOLD, IVORY) + path(`M${i * 39 + 19.5} 21l6 7l-6 7l-6-7Z`, "none", `stroke="${GOLD}" stroke-width="1.4"`) + dot(i * 39 + 19.5, 28, 1.8, IVORY);
  return out(390, 48, u, s);
}

/** crimson brocade with small gold buti, repeats both ways */
export function brocade(u) {
  let s = `<rect width="240" height="240" fill="#76091f"/>`;
  for (let j = 0; j <= 4; j++)
    for (let i = 0; i <= 4; i++) {
      const x = i * 60 + (j % 2) * 30, y = j * 60;
      for (const dx of [0, -240]) {
        s += `<g transform="translate(${x + dx} ${y})" fill="#96203a">${path("M0 -11C7 -5 7 3 0 9C-7 3 -7 -5 0 -11Z", "#981f37")}${dot(0, 0, 2.6, "#c48a3a")}${dot(-9, 8, 1.8, "#a93a44")}${dot(9, 8, 1.8, "#a93a44")}</g>`;
        s += dot(x + dx + 30, y + 30, 1.5, "#a8452f");
      }
    }
  return out(240, 240, u, s);
}

/** ivory paper with faint gold sprigs, repeats both ways */
export function paper(u) {
  let s = `<rect width="390" height="390" fill="#fbf3e2"/>`;
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const x = i * 65 + (j % 2) * 32.5, y = j * 65;
      for (const dx of [0, -390]) s += `<g transform="translate(${x + dx} ${y})" fill="#eddcb4">${path("M0 -9C4 -4 4 1 0 4C-4 1 -4 -4 0 -9Z", "#ecd9ae")}${path("M-2 5C-7 4 -10 0 -10 -3C-6 -2 -3 1 -2 5ZM2 5C7 4 10 0 10 -3C6 -2 3 1 2 5Z", "#efdfba")}</g>`;
    }
  return out(390, 390, u, s);
}

/** a royal parasol: 110 x 96 */
export function parasol(u) {
  let s = stroke("M55 40V94", "#a9761c", 3.4) + path("M55 3C50 9 51 13 55 15C59 13 60 9 55 3Z", "url(#gold)", `stroke="${INK}" stroke-width=".8"`);
  s += path("M5 46C10 24 30 13 55 13C80 13 100 24 105 46C94 40 86 40 80 47C72 40 62 40 55 47C48 40 38 40 30 47C24 40 16 40 5 46Z", "url(#silk)", `stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"`);
  for (const x of [22, 38, 55, 72, 88]) s += stroke(`M55 15Q${(55 + x) / 2 + (x - 55) * 0.2} 24 ${x} 40`, GOLD, 1.1);
  for (const x of [5, 30, 55, 80, 105]) s += stroke(`M${x} 47v7`, GOLD, 1.2) + dot(x === 5 ? 6 : x === 105 ? 104 : x, 57, 3, IVORY, `stroke="${GOLD}" stroke-width="1"`);
  return out(110, 96, u, s);
}

/** a small parting: gold lines and a lotus between two beads, 190 x 34 */
export function divider(u) {
  let s = "";
  for (const m of [1, -1]) s += `<g transform="translate(95 0) scale(${m} 1)">${stroke("M22 20C40 20 46 14 60 14C68 14 72 18 68 21C65 23 62 20 64 18", "#b8862b", 1.6)}${dot(78, 17, 2.4, CRIMSON)}${dot(87, 17, 1.6, "#b8862b")}${stroke("M16 26H52", "#b8862b", 1)}</g>`;
  for (const [a, l] of [[-70, 14], [70, 14], [-38, 18], [38, 18], [0, 21]]) s += `<path d="M95 26C${95 - l * 0.34} ${26 - l * 0.3} ${95 - l * 0.24} ${26 - l * 0.75} 95 ${26 - l}C${95 + l * 0.24} ${26 - l * 0.75} ${95 + l * 0.34} ${26 - l * 0.3} 95 26Z" fill="url(#silk)" stroke="#b8862b" stroke-width="1" transform="rotate(${a} 95 26)"/>`;
  return out(190, 34, u, s + dot(95, 28, 3, GOLD));
}

/** the elephant without its trunk, facing right */
export const body = (u) => out(E.BOX.w, E.BOX.h, u, E.body());
/** the trunk from hanging to raised, side by side */
export function trunks(u) {
  const { x, y, w, h } = E.TRUNK_BOX, fw = Math.round(w * u), fh = Math.round(h * u);
  const frames = Array.from({ length: E.FRAMES }, (_, i) => `<svg x="${i * fw}" y="0" width="${fw}" height="${fh}" viewBox="${x} ${y} ${w} ${h}">${E.trunk(i / (E.FRAMES - 1))}</svg>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${fw * E.FRAMES}" height="${fh}">${defs}${frames.join("")}</svg>`;
}
