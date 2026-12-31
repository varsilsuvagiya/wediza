// The pictures of the Patang design: paper kites, Gujarati rooftops, tukkal lanterns and the thread spool.
// Everything is drawn here as SVG; no outside art. All sizes are design px.

const n = (v) => Math.round(v * 100) / 100;
/** the same "random" numbers on every run */
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const svg = (w, h, body) => ({ w, h, body });

const PAPER = {
  red: ["#e23b2b", "#b5221c"], yellow: ["#ffcf33", "#f0a90c"], teal: ["#14a3ad", "#0b7a86"], pink: ["#f0559c", "#c92f77"],
  green: ["#54ab3c", "#35842a"], violet: ["#7c58c9", "#59399f"], orange: ["#fb8b24", "#dd6208"], cream: ["#fff7e2", "#f8e6bd"], navy: ["#2c3f8f", "#1b2a66"],
};
const grad = (id, [a, b]) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const defs = () => `<defs>${Object.entries(PAPER).map(([k, v]) => grad(k, v)).join("")}</defs>`;
const fill = (k) => `url(#${k})`;

/**
 * One paper kite: a diamond of coloured paper, the straight bamboo spine, the bent bamboo bow and the small paper tail.
 * `t` top, `l`/`r` side corners and `b` bottom corner, all as [x, y]. `look` says how the paper is pieced.
 */
function kite({ t, l, r, b, tail, base, second, third, look, disc }) {
  const P = (p) => `${n(p[0])} ${n(p[1])}`, mid = [t[0], l[1]];
  const lerp = (a, c, k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k];
  // the sides of a flying kite bow in a little
  const side = (a, c, k = 0.04) => { const m = lerp(a, c, 0.5), q = lerp(m, mid, k); return `Q${P(q)} ${P(c)}`; };
  const outline = `M${P(t)}${side(t, r)}${side(r, b)}${side(b, l)}${side(l, t)}Z`;
  const id = `clip${Math.round(t[0] + b[1])}`;
  let pieces = "";
  if (look === "halves") pieces = `<path d="M${P(t)}L${P(r)}L${n(r[0] + 40)} ${n(b[1] + 9)}L${P([t[0], b[1] + 9])}Z" fill="${fill(second)}"/>`;
  if (look === "quarters") pieces = `<path d="M${P(t)}L${n(r[0] + 20)} ${n(t[1] - 9)}L${n(r[0] + 20)} ${P([mid[1]])}L${P(mid)}Z" fill="${fill(second)}"/><path d="M${P(mid)}L${n(l[0] - 20)} ${n(mid[1])}L${n(l[0] - 20)} ${n(b[1] + 9)}L${P([t[0], b[1] + 9])}Z" fill="${fill(second)}"/>`;
  if (look === "belly") pieces = `<path d="M${P(l)}Q${P([mid[0], mid[1] + (b[1] - mid[1]) * 0.1])} ${P(r)}L${P(b)}Z" fill="${fill(second)}"/>`;
  if (look === "wings") pieces = `<path d="M${P(l)}L${P(lerp(l, t, 0.55))}L${P(lerp(l, b, 0.55))}Z" fill="${fill(second)}"/><path d="M${P(r)}L${P(lerp(r, t, 0.55))}L${P(lerp(r, b, 0.55))}Z" fill="${fill(second)}"/><path d="M${P(b)}L${P(lerp(b, l, 0.4))}L${P(lerp(b, r, 0.4))}Z" fill="${fill(third)}"/><path d="M${P(t)}L${P(lerp(t, l, 0.4))}L${P(lerp(t, r, 0.4))}Z" fill="${fill(third)}"/>`;
  if (look === "bands") pieces = `<path d="M${P(lerp(t, l, 0.52))}L${P(lerp(t, r, 0.52))}L${P(r)}L${P(lerp(r, b, 0.22))}L${P(lerp(l, b, 0.22))}L${P(l)}Z" fill="${fill(second)}"/>`;
  if (look === "star") pieces = `<path d="M${P(t)}Q${P(mid)} ${P(r)}Q${P(mid)} ${P(b)}Q${P(mid)} ${P(l)}Q${P(mid)} ${P(t)}Z" fill="${fill(second)}"/>`;
  const w = r[0] - l[0], h = b[1] - t[1];
  // light on one side, shade on the other: paper stretched over the spine
  const light = `<path d="M${P(t)}L${P(l)}L${P(b)}Z" fill="#fff" opacity=".13"/><path d="M${P(t)}L${P(r)}L${P(b)}Z" fill="#000" opacity=".05"/>`;
  const creases = Array.from({ length: 5 }, (_, i) => `<path d="M${P(mid)}L${n(l[0] + w * rnd(i, t[0]))} ${n(t[1] + h * rnd(i, b[1]))}" stroke="#fff" stroke-width="${n(w * 0.004)}" opacity=".28"/>`).join("");
  const bow = `M${P(l)}C${n(l[0] + w * 0.16)} ${n(t[1] + h * 0.14)} ${n(r[0] - w * 0.16)} ${n(t[1] + h * 0.14)} ${P(r)}`;
  const sticks = `<path d="M${P(t)}L${P(b)}M${bow.slice(1)}" fill="none" stroke="#7a4a1c" stroke-width="${n(w * 0.014)}" stroke-linecap="round"/><path d="${bow}" fill="none" stroke="#f3cf8e" stroke-width="${n(w * 0.004)}" opacity=".8"/>`;
  const end = tail ? `<path d="M${n(b[0])} ${n(b[1] - 5)}L${n(b[0] + tail[0])} ${n(b[1] + tail[1])}Q${n(b[0])} ${n(b[1] + tail[1] - 7)} ${n(b[0] - tail[0])} ${n(b[1] + tail[1])}Z" fill="${fill(third)}" stroke="#00000022"/>` : "";
  const moon = disc ? `<circle cx="${n(mid[0])}" cy="${n(mid[1])}" r="${disc + 3}" fill="${fill(third)}"/><circle cx="${n(mid[0])}" cy="${n(mid[1])}" r="${disc}" fill="${fill("cream")}"/>` : "";
  return `<clipPath id="${id}"><path d="${outline}"/></clipPath>${end}<path d="${outline}" fill="${fill(base)}"/><g clip-path="url(#${id})">${pieces}${light}${creases}</g>${sticks}<path d="${outline}" fill="none" stroke="#00000030" stroke-width="1"/>${moon}`;
}

const SMALL = { red: ["yellow", "navy", "halves"], yellow: ["teal", "red", "belly"], teal: ["yellow", "pink", "wings"], pink: ["orange", "navy", "quarters"], green: ["yellow", "red", "bands"], violet: ["pink", "yellow", "star"] };
/** the six kites of the string, each with a round paper patch in the middle for a date */
export function smallKite(colour) {
  const [second, third, look] = SMALL[colour];
  return svg(180, 200, `${defs()}<g>${kite({ t: [90, 4], l: [5, 88], r: [175, 88], b: [90, 174], tail: [21, 24], base: colour, second, third, look, disc: 37 })}</g>`);
}

/** the large kite that carries a portrait: its round window is left open */
export function frame() {
  const k = kite({ t: [150, 4], l: [4, 148], r: [296, 148], b: [150, 292], tail: [34, 36], base: "red", second: "yellow", third: "teal", look: "quarters" });
  return svg(300, 330, `${defs()}<mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="330"><rect width="300" height="330" fill="#fff"/><circle cx="150" cy="148" r="90" fill="#000"/></mask><g mask="url(#hole)">${k}</g><circle cx="150" cy="148" r="93" fill="none" stroke="#fff7e2" stroke-width="7"/><circle cx="150" cy="148" r="97" fill="none" stroke="#1b2a66" stroke-width="1.6"/>`);
}

// ───────── rooftops ─────────

/** a small kite far away, with its tail */
function speck(x, y, s, colour, turn) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${n(s)})"><path d="M0 -11L10 0L0 11L-10 0Z" fill="${colour}"/><path d="M0 -11L0 11M-10 0Q0 -8 10 0" stroke="#00000055" stroke-width=".9" fill="none"/><path d="M0 9L4 15L-4 15Z" fill="${colour}"/></g>`;
}

const DAY = { walls: ["#e9a15f", "#d9745a", "#f0c27a", "#8fbcb4", "#e58b6d", "#f3d49b", "#c58aa6"], far: "#a9c6dc", trim: "#fbeccb", shade: "#00000022", win: "#4a3a5c", door: "#7a4630", line: "#7b3f2c", tank: "#3c4a63", glow: false };
const DUSK = { walls: ["#3b3560", "#46336a", "#2f3360", "#4a3a5e", "#343d6b", "#3d2f58", "#2e2f55"], far: "#25285a", trim: "#8d79a8", shade: "#00000033", win: "#ffd36a", door: "#221b3d", line: "#1a1736", tank: "#1d1b40", glow: true };

/** one flat-roofed house with its parapet, windows and whatever stands on the terrace */
function house(x, w, top, c, i) {
  const wall = c.walls[i % c.walls.length], H = 200;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${H - top}" fill="${wall}"/><rect x="${x + w - 7}" y="${top}" width="7" height="${H - top}" fill="${c.shade}"/>`;
  // parapet with pierced openings
  s += `<rect x="${x - 2}" y="${top - 11}" width="${w + 4}" height="11" fill="${wall}"/><rect x="${x - 3}" y="${top - 13}" width="${w + 6}" height="3.4" fill="${c.trim}"/><rect x="${x - 2}" y="${top - 1}" width="${w + 4}" height="3" fill="${c.trim}"/>`;
  for (let p = x + 6; p < x + w - 6; p += 9) s += `<rect x="${p}" y="${top - 8}" width="4" height="5.5" rx="2" fill="${c.line}" opacity=".55"/>`;
  const cols = Math.max(1, Math.floor((w - 12) / 24)), gap = (w - cols * 13) / (cols + 1);
  for (let j = 0; top + 14 + j * 34 < H - 16; j++)
    for (let k = 0; k < cols; k++) {
      const wx = x + gap + k * (13 + gap), wy = top + 14 + j * 34, lit = c.glow && rnd(i * 9 + k, j + 3) > 0.42;
      s += `<path d="M${n(wx)} ${wy + 20}V${wy + 6}Q${n(wx)} ${wy} ${n(wx + 6.5)} ${wy}Q${n(wx + 13)} ${wy} ${n(wx + 13)} ${wy + 6}V${wy + 20}Z" fill="${c.glow && !lit ? c.line : c.win}" stroke="${c.trim}" stroke-width="1.6"/><path d="M${n(wx + 6.5)} ${wy + 1}V${wy + 20}M${n(wx)} ${wy + 10}H${n(wx + 13)}" stroke="${c.trim}" stroke-width=".8" opacity=".7"/><rect x="${n(wx - 2)}" y="${wy + 20}" width="17" height="2.6" fill="${c.trim}"/>`;
    }
  return s;
}

/** a chabutro: the carved bird house on a post that stands in Gujarati lanes */
function chabutro(x, y, c) {
  return `<rect x="${x - 3}" y="${y - 36}" width="6" height="36" fill="${c.door}"/><path d="M${x - 15} ${y - 36}H${x + 15}L${x + 11} ${y - 40}H${x - 11}Z" fill="${c.trim}"/><rect x="${x - 10}" y="${y - 55}" width="20" height="15" fill="${c.walls[1]}"/><path d="M${x - 7} ${y - 40}v-8q3 -5 6 0v8ZM${x + 1} ${y - 40}v-8q3 -5 6 0v8Z" fill="${c.line}"/><path d="M${x - 15} ${y - 55}H${x + 15}Q${x + 5} ${y - 59} ${x} ${y - 70}Q${x - 5} ${y - 59} ${x - 15} ${y - 55}Z" fill="${c.walls[0]}" stroke="${c.trim}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 72}" r="2.2" fill="${c.trim}"/>`;
}
const tank = (x, y, c) => `<rect x="${x}" y="${y - 26}" width="22" height="18" rx="3" fill="${c.tank}"/><rect x="${x - 1}" y="${y - 28}" width="24" height="4" rx="2" fill="${c.tank}"/><path d="M${x + 3} ${y - 8}V${y}M${x + 19} ${y - 8}V${y}M${x} ${y - 21}h22M${x} ${y - 15}h22" stroke="${c.trim}" stroke-width="1" opacity=".55"/>`;
function washing(x, y, w, c) {
  const cloth = ["#e8484a", "#fbe27a", "#2a9d9b", "#f7f1e1"];
  let s = `<path d="M${x} ${y - 24}V${y}M${x + w} ${y - 24}V${y}" stroke="${c.line}" stroke-width="1.6"/><path d="M${x} ${y - 23}Q${x + w / 2} ${y - 15} ${x + w} ${y - 23}" stroke="${c.line}" fill="none" stroke-width=".8"/>`;
  for (let i = 0; i < 3; i++) { const cx = x + 6 + i * (w - 16) / 2.6, cy = y - 21 + (i === 1 ? 2.4 : 0.6); s += `<path d="M${n(cx)} ${n(cy)}h9l-1 ${11 + i}q-4 2 -8 0Z" fill="${c.glow ? c.tank : cloth[i]}"/>`; }
  return s;
}

/** rooftops of an old city, repeats sideways every 390 */
export function roofs(night = false) {
  const c = night ? DUSK : DAY;
  let s = "";
  // the far row, one colour, with domes and water tanks
  let far = `M0 200V118`;
  [[0, 34, 112], [34, 44, 96], [78, 30, 108], [108, 52, 88], [160, 36, 104], [196, 48, 92], [244, 40, 110], [284, 56, 94], [340, 50, 118]].forEach(([x, w, y], i) => {
    far += `V${y}H${x + w}`;
    if (i % 3 === 1) s += `<path d="M${x + w / 2 - 11} ${y}q0 -17 11 -19q11 2 11 19Z" fill="${c.far}"/><path d="M${x + w / 2} ${y - 19}v-7" stroke="${c.far}" stroke-width="1.6"/>`;
    if (i % 3 === 2) s += `<rect x="${x + 6}" y="${y - 12}" width="14" height="12" rx="2" fill="${c.far}"/>`;
  });
  s += `<path d="${far}V200Z" fill="${c.far}"/>`;
  const front = [[-12, 62, 140], [50, 58, 126], [108, 74, 152], [182, 50, 130], [232, 70, 146], [302, 76, 134]];
  front.forEach(([x, w, y], i) => (s += house(x, w, y, c, i + (night ? 2 : 0))));
  s += house(-12 + 390, 62, 140, c, night ? 2 : 0);
  s += tank(16, 127, c) + chabutro(79, 113, c) + washing(118, 139, 54, c) + tank(196, 117, c) + washing(242, 133, 46, c) + chabutro(352, 121, c);
  // bunting of little flags between two terraces
  for (let i = 0; i < 11; i++) { const x = 250 + i * 9.4, y = 108 + Math.sin((i / 10) * Math.PI) * 10; s += `<path d="M${n(x)} ${n(y)}l8 0l-4 8Z" fill="${night ? "#ffd36a" : ["#e23b2b", "#ffcf33", "#14a3ad", "#f0559c"][i % 4]}"/>`; }
  s += `<path d="M248 108Q297 128 345 108" stroke="${c.line}" fill="none" stroke-width=".8"/>`;
  return svg(390, 200, s);
}

/** faraway kites, repeats both ways */
export function flock() {
  const cols = ["#e23b2b", "#f0a90c", "#0b7a86", "#c92f77", "#35842a", "#59399f"];
  const spots = [[34, 42, 1.1, -18], [168, 22, 0.7, 12], [296, 70, 1.3, 22], [96, 148, 0.8, 8], [232, 176, 0.65, -14], [352, 232, 0.9, -24], [52, 286, 0.7, 20], [188, 318, 1.15, -8], [300, 344, 0.6, 16]];
  return svg(390, 390, spots.map(([x, y, s, t], i) => `<path d="M${x} ${y + 9 * s}q${n((rnd(i) - 0.5) * 30)} 30 ${n((rnd(i, 2) - 0.5) * 20)} 58" stroke="#31577a" stroke-width=".5" fill="none" opacity=".45"/>${speck(x, y, s, cols[i % 6], t)}`).join(""));
}

export function cloud() {
  const puffs = [[56, 72, 34], [96, 56, 40], [140, 62, 36], [180, 76, 28], [118, 80, 30], [84, 82, 26], [154, 84, 24]];
  return svg(240, 110, `<defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs><g filter="url(#soft)" fill="#fff" opacity=".85">${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y - 4}" r="${r * 0.8}"/>`).join("")}</g>`);
}

/** a string of little paper kites over a door, repeats every 390 */
export function bunting() {
  const cols = ["#e23b2b", "#ffcf33", "#14a3ad", "#f0559c", "#54ab3c", "#7c58c9"];
  let s = `<path d="M0 6Q97.5 18 195 6T390 6" stroke="#7a4a1c" stroke-width="1.2" fill="none"/>`;
  for (let i = 0; i < 12; i++) {
    const x = 16.25 + i * 32.5, t = (x % 195) / 195, y = 6 + (x < 195 ? 1 : -1) * 24 * t * (1 - t);
    s += `<g transform="translate(${x} ${n(y)})"><path d="M0 0L12 13L0 27L-12 13Z" fill="${cols[i % 6]}"/><path d="M0 0L-12 13L0 27Z" fill="#fff" opacity=".18"/><path d="M0 0V27M-12 13Q0 3 12 13" stroke="#6b3d15" stroke-width=".8" fill="none"/><path d="M0 25L6 35Q0 32 -6 35Z" fill="${cols[(i + 2) % 6]}"/></g>`;
  }
  return svg(390, 46, s);
}

/** a tukkal, the paper lantern that flies on the kite string after dark */
export function lantern() {
  return svg(48, 62, `<defs><radialGradient id="g"><stop offset="0" stop-color="#ffd36a" stop-opacity=".85"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a3d"/><stop offset=".6" stop-color="#ffb347"/><stop offset="1" stop-color="#ffe9a6"/></linearGradient></defs><ellipse cx="24" cy="32" rx="24" ry="30" fill="url(#g)"/><path d="M14 16Q24 8 34 16L32 46Q24 50 16 46Z" fill="url(#p)"/><path d="M19 13L20 47M29 13L28 47" stroke="#c2521c" stroke-width=".7" opacity=".6"/><ellipse cx="24" cy="46.5" rx="8" ry="2.6" fill="#fff4c9"/><path d="M14 16Q24 21 34 16" stroke="#c2521c" stroke-width="1" fill="none"/>`);
}

/** the firki: the spool the kite string is wound on */
export function firki() {
  let s = defs() + `<g transform="rotate(-24 60 60)"><rect x="6" y="56" width="108" height="8" rx="4" fill="#8a5526"/><rect x="6" y="57" width="108" height="2.4" rx="1.2" fill="#d99a58"/><rect x="34" y="38" width="52" height="44" rx="12" fill="${fill("pink")}"/>`;
  for (let i = 0; i < 13; i++) s += `<path d="M${36 + i * 4} 39q-5 21 0 42" stroke="#fff" stroke-width="1" opacity=".45" fill="none"/>`;
  for (const x of [32, 88]) s += `<ellipse cx="${x}" cy="60" rx="8" ry="31" fill="${fill("teal")}"/><ellipse cx="${x}" cy="60" rx="3.6" ry="15" fill="${fill("yellow")}"/>`;
  return svg(120, 120, s + `</g>`);
}

/** a paper bow of a kite's tail */
export function bow(colour) {
  return svg(48, 30, `${defs()}<path d="M24 15L5 4Q9 15 4 26ZM24 15L43 4Q39 15 44 26Z" fill="${fill(colour)}" stroke="#00000030"/><path d="M5 4L24 15L4 26M43 4L24 15L44 26" stroke="#fff" stroke-width=".8" opacity=".4" fill="none"/><circle cx="24" cy="15" r="4.6" fill="${fill("yellow")}" stroke="#7a4a1c" stroke-width=".8"/>`);
}
