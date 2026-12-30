// The pictures of the Kamal design: a lotus pond painted flat, in the manner of pichwai cloth, with gold outlines. All shapes are our own,
// written as SVG here. Each piece is { w, h, body } in design px; build.mjs turns it into pixels.
const GOLD = "#c9a04a", GOLD_LIGHT = "#f0d68a", CREAM = "#fdf1da", WATER = "#0f3d46", ROSE = "#c73f72", DEEP = "#8e2150", PINK = "#f08cac", BLUSH = "#fbd3da";

const n = (v) => Math.round(v * 100) / 100;
const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.6) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;
const defs = (...d) => `<defs>${d.join("")}</defs>`;
const circle = (x, y, r, fill, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}" ${extra}/>`;
const path = (d, fill, stroke = "none", w = 1, extra = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/** a pointed lotus petal from its foot (x,y), pointing at angle a (0 = up), length l, half width w */
const leafShape = (x, y, a, l, w) => {
  const r = (a * Math.PI) / 180, p = (i, j) => `${n(x + Math.cos(r) * i + Math.sin(r) * j)} ${n(y + Math.sin(r) * i - Math.cos(r) * j)}`;
  return `M${p(0, 0)}C${p(w * 0.75, l * 0.08)} ${p(w * 1.25, l * 0.42)} ${p(w * 0.72, l * 0.68)}C${p(w * 0.45, l * 0.84)} ${p(w * 0.08, l * 0.9)} ${p(0, l)}C${p(-w * 0.08, l * 0.9)} ${p(-w * 0.45, l * 0.84)} ${p(-w * 0.72, l * 0.68)}C${p(-w * 1.25, l * 0.42)} ${p(-w * 0.75, l * 0.08)} ${p(0, 0)}Z`;
};

/** one large painted petal, 80 by 150, the foot at (40, 148) */
function bigPetal(id, stops) {
  const out = leafShape(40, 148, 0, 146, 33);
  let s = defs(lin(id, stops)) + path(out, `url(#${id})`);
  // veins running from the foot to the tip
  for (const k of [-24, -15, -7, 0, 7, 15, 24]) s += path(`M40 146C${40 + k * 0.9} 118 ${40 + k * 1.1} 62 ${40 + k * 0.22} ${10 + Math.abs(k) * 1.5}`, "none", DEEP, 0.6, `opacity="${k ? 0.34 : 0.45}"`);
  for (const k of [-19, -11, 11, 19]) s += path(`M40 144C${40 + k} 120 ${40 + k * 1.15} 74 ${40 + k * 0.55} 40`, "none", "#fff4ec", 1.3, 'opacity="0.35"');
  s += path(leafShape(40, 142, 0, 131, 27), "none", "#fff0e6", 0.7, 'opacity="0.55"');
  s += path(out, "none", GOLD, 1.4);
  return { w: 80, h: 150, body: s };
}
export const petal = () => bigPetal("kp", [[0, "#a8285d"], [0.3, "#d24f80"], [0.68, "#f08cac"], [1, "#fbdbe0"]]);
export const petalPale = () => bigPetal("kq", [[0, "#c34a79"], [0.34, "#f4a9bf"], [0.8, "#fde6e4"], [1, "#fff6ea"]]);

/** the seed pod with its ring of gold stamens, 74 by 52 */
export function pod() {
  let s = defs(rad("kpod", [[0, "#ffe9a0"], [0.6, "#e3b23f"], [1, "#a97a1e"]], 0.42, 0.3, 0.75));
  for (let i = 0; i <= 18; i++) {
    const a = -104 + i * (208 / 18), r = (a * Math.PI) / 180, x = 37 + Math.sin(r) * 33, y = 42 - Math.cos(r) * 34;
    s += path(`M${n(37 + Math.sin(r) * 14)} ${n(40 - Math.cos(r) * 14)}Q${n(37 + Math.sin(r) * 29)} ${n(40 - Math.cos(r) * 24)} ${n(x)} ${n(y + 3)}`, "none", GOLD_LIGHT, 1) + circle(x, y + 3, 2, "#ffcf55", `stroke="#b5831f" stroke-width="0.5"`);
  }
  s += path("M14 26C16 42 26 51 37 51C48 51 58 42 60 26Z", "#9aa83c", GOLD, 1.2);
  s += `<ellipse cx="37" cy="26" rx="23" ry="10" fill="url(#kpod)" stroke="${GOLD}" stroke-width="1.4"/>`;
  for (const [x, y] of [[26, 24], [34, 21], [43, 22], [50, 27], [40, 29], [30, 30]]) s += `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.7" fill="#7c5a16"/>`;
  return { w: 74, h: 52, body: s };
}

/** a lily pad seen from a low angle, inside a 220 by 100 box */
function padBody(id, cx, cy, rx, ry) {
  const a = (deg, k = 1) => [n(cx + Math.sin((deg * Math.PI) / 180) * rx * k), n(cy - Math.cos((deg * Math.PI) / 180) * ry * k)];
  const [x0, y0] = a(128), [x1, y1] = a(150);
  const leaf = `M${cx} ${cy}L${x1} ${y1}A${rx} ${ry} 0 1 1 ${x0} ${y0}Z`;
  let s = defs(rad(id, [[0, "#86ac5a"], [0.6, "#4f7f4b"], [1, "#2c5c41"]], 0.45, 0.42, 0.62));
  s += `<ellipse cx="${cx}" cy="${cy + ry * 0.2}" rx="${rx}" ry="${ry}" fill="#062329" opacity="0.45"/>`;
  s += path(leaf, `url(#${id})`, "#a9bd6e", 1.3);
  for (let d = 0; d < 360; d += 22.5) {
    if (d > 120 && d < 160) continue;
    const [x, y] = a(d, 0.88), [mx, my] = a(d + 7, 0.48);
    s += path(`M${cx} ${cy}Q${mx} ${my} ${x} ${y}`, "none", "#cbdc8e", 0.9, 'opacity="0.55"');
  }
  for (let d = 0; d < 360; d += 9) if (d < 126 || d > 153) s += circle(...a(d, 0.95), 0.85, GOLD_LIGHT, 'opacity="0.75"');
  return s;
}
export const pad = () => ({ w: 220, h: 100, body: padBody("kpad", 110, 46, 104, 42) });

/** a closed bud on its stem, 60 by 150 */
function budBody(id, x, y, s) {
  // (x,y) = foot of the bud, s = its length
  let out = defs(lin(id, [[0, "#fbd3da"], [0.35, "#ee85a8"], [1, "#b02f64"]]));
  out += path(leafShape(x - s * 0.04, y, -15, s * 0.86, s * 0.21), `url(#${id})`, GOLD, 0.9) + path(leafShape(x + s * 0.04, y, 15, s * 0.86, s * 0.21), `url(#${id})`, GOLD, 0.9);
  out += path(leafShape(x, y + s * 0.02, 0, s, s * 0.25), `url(#${id})`, GOLD, 1);
  out += path(`M${x} ${y}Q${x - s * 0.02} ${y - s * 0.5} ${x} ${y - s * 0.9}`, "none", "#fff0e6", 0.8, 'opacity="0.7"');
  for (const a of [-34, 34, 0]) out += path(leafShape(x, y + s * 0.04, a, s * (a ? 0.46 : 0.3), s * 0.09), "#5c8a48", "#a9bd6e", 0.7);
  return out;
}
export function bud() {
  let s = path("M30 150C24 122 37 100 30 74", "none", "#4f7f4b", 3.4) + path("M29 118C16 112 10 100 11 90C24 94 30 104 29 118Z", "#4f7f4b", "#a9bd6e", 0.8);
  s += budBody("kbud", 30, 76, 68);
  return { w: 60, h: 150, body: s };
}

/** a whole open lotus, small, seen from the side: foot at (x,y), petal length s */
function lotusBody(id, x, y, s) {
  let out = defs(lin(`${id}a`, [[0, "#fbd3da"], [0.45, "#ee83a7"], [1, "#b02f64"]]), lin(`${id}b`, [[0, "#fff6ea"], [0.5, "#fbccd6"], [1, "#dc5a8a"]]));
  for (const [a, l] of [[-66, 0.84], [66, 0.84], [-45, 0.96], [45, 0.96], [-23, 1.04], [23, 1.04], [0, 1.1]]) out += path(leafShape(x, y, a, s * l, s * 0.23), `url(#${id}a)`, GOLD, 0.8);
  out += `<ellipse cx="${x}" cy="${n(y - s * 0.46)}" rx="${n(s * 0.22)}" ry="${n(s * 0.1)}" fill="#f0c14a" stroke="#a97a1e" stroke-width="0.8"/>`;
  for (let i = -4; i <= 4; i++) out += circle(x + i * s * 0.07, y - s * 0.6 + Math.abs(i) * s * 0.022, n(s * 0.025), GOLD_LIGHT);
  for (const [a, l] of [[-84, 0.74], [84, 0.74], [-58, 0.66], [58, 0.66], [-28, 0.46], [28, 0.46], [0, 0.36]]) out += path(leafShape(x, y + s * 0.03, a, s * l, s * 0.19), `url(#${id}b)`, GOLD, 0.8);
  return out;
}
export const bloom = () => ({ w: 120, h: 90, body: lotusBody("kbl", 60, 80, 62) });

/** the pond water: fine painted ripples in rows, repeats both ways */
export function water() {
  let s = `<rect width="390" height="390" fill="${WATER}"/>`;
  for (let j = -1; j <= 20; j++) {
    const y = j * 19.5 + 6, off = ((j % 2) + 2) % 2 ? 32.5 : 0;
    for (let i = -1; i <= 6; i++) {
      const x = i * 65 + off;
      s += path(`M${x + 6} ${y}q9 -5.5 18 0t18 0`, "none", "#2b6870", 1.1, 'opacity="0.6"');
      if ((((i % 6) + 6) % 6 * 5 + ((j % 20) + 20) % 20 * 3) % 7 === 0) s += path(`M${x + 16} ${y + 7}q7 -3.6 14 0`, "none", "#4c8c8b", 1, 'opacity="0.55"') + circle(x + 52, y + 8, 1, GOLD, 'opacity="0.55"');
    }
  }
  return { w: 390, h: 390, body: s, tile: true };
}

/** cream cloth with small four-petal prints, repeats both ways */
export function paper() {
  let s = `<rect width="390" height="390" fill="#fbf2e0"/>`;
  for (let j = 0; j <= 10; j++)
    for (let i = 0; i <= 10; i++) {
      const x = i * 39 + (j % 2) * 19.5, y = j * 39;
      for (const dx of [0, -390]) {
        for (const a of [0, 90, 180, 270]) s += path(leafShape(x + dx, y, a, 5, 1.7), "#ecd9b4");
        s += circle(x + dx + 19.5, y + 19.5, 0.9, "#e6cf9f");
      }
    }
  return { w: 390, h: 390, body: s, tile: true };
}

/** a garland of gold strings with hanging buds, repeats every 390 */
export function garland() {
  let s = defs(lin("kg", [[0, "#b02f64"], [0.55, "#ee85a8"], [1, "#fbd3da"]]));
  for (let x = 0; x <= 390; x += 78) {
    s += path(`M${x - 39} 6Q${x} 30 ${x + 39} 6`, "none", GOLD, 1.4) + path(`M${x} 6Q${x + 39} 30 ${x + 78} 6`, "none", GOLD, 1.4);
    for (const t of [0.16, 0.32, 0.5, 0.68, 0.84]) s += circle(x - 39 + 78 * t, 6 + 48 * t * (1 - t), 2.4, t === 0.5 ? PINK : CREAM, `stroke="${GOLD}" stroke-width="0.6"`);
    // at the post: a leaf pair, a string of beads and a bud hanging head down
    for (const dx of [0, 39]) {
      const long = dx === 0, end = long ? 30 : 18, top = long ? 8 : 18;
      s += path(`M${x + dx} ${top}V${end}`, "none", GOLD, 1);
      for (let y = top + 4; y < end; y += 6) s += circle(x + dx, y, 2, GOLD_LIGHT);
      s += path(leafShape(x + dx, end + (long ? 20 : 15), 0, long ? 21 : 16, long ? 6 : 4.6), "url(#kg)", GOLD, 0.8, `transform="rotate(180 ${x + dx} ${end + (long ? 10 : 7.5)})"`);
      for (const a of [-125, 125]) s += path(leafShape(x + dx, end - 1, a, long ? 11 : 8, 3), "#5c8a48", "#a9bd6e", 0.6);
    }
    for (let i = 0; i < 8; i++) s += path(leafShape(x, 6, i * 45, 7, 2.6), BLUSH, GOLD, 0.5);
    s += circle(x, 6, 3, "#f0c14a");
  }
  s += path("M-4 2H394", "none", GOLD, 2.4);
  return { w: 390, h: 60, body: s };
}

/** the far bank: pads, small lotuses and buds along the foot, repeats every 390 */
export function shore() {
  let s = "";
  const wrap = (f) => [-390, 0, 390].forEach((dx, k) => (s += f(dx, k)));
  wrap((dx, k) => padBody(`ks1${k}`, 40 + dx, 108, 56, 17) + padBody(`ks2${k}`, 148 + dx, 116, 50, 15) + padBody(`ks3${k}`, 262 + dx, 106, 60, 18) + padBody(`ks4${k}`, 350 + dx, 118, 44, 13));
  wrap((dx, k) => path(`M${104 + dx} 130C${100 + dx} 104 ${112 + dx} 90 ${106 + dx} 72`, "none", "#4f7f4b", 2.6) + budBody(`ksb${k}`, 106 + dx, 74, 30) + path(`M${318 + dx} 130C${324 + dx} 112 ${312 + dx} 104 ${316 + dx} 92`, "none", "#4f7f4b", 2.4) + budBody(`ksc${k}`, 316 + dx, 94, 26));
  wrap((dx, k) => lotusBody(`ksl${k}`, 42 + dx, 108, 34) + lotusBody(`ksm${k}`, 208 + dx, 120, 28) + lotusBody(`ksn${k}`, 268 + dx, 104, 40));
  for (const [x, y] of [[20, 62], [70, 90], [160, 84], [232, 66], [352, 82], [186, 100]]) s += circle(x, y, 1.4, GOLD_LIGHT, 'opacity="0.8"');
  return { w: 390, h: 130, body: s };
}

export function frame() {
  // the window of the photograph: x 22.4..257.6, y 24..350, the top rounded like the stylesheet's (50% / 34%)
  const arch = (d) => {
    const x0 = 22.4 - d, x1 = 257.6 + d, y0 = 24 - d, y1 = 350 + d, rx = (x1 - x0) / 2, ry = 111 + d;
    return `M${x0} ${y1}V${y0 + ry}A${rx} ${ry} 0 0 1 ${x1} ${y0 + ry}V${y1}Z`;
  };
  let s = defs(lin("kfr", [[0, "#f6e2a2"], [0.35, "#c9a04a"], [0.65, "#efd489"], [1, "#a97f2c"]], 1, 1));
  s += path(`${arch(16)}${arch(0)}`, "url(#kfr)", "none", 1, 'fill-rule="evenodd"');
  s += path(`${arch(12)}${arch(4)}`, WATER, "none", 1, 'fill-rule="evenodd"');
  for (const [d, w] of [[16, 1.2], [12, 0.8], [4, 0.8], [0, 1.4]]) s += path(arch(d), "none", "#8f6a22", w);
  for (let y = 144; y <= 340; y += 14) for (const x of [14.4, 265.6]) s += circle(x, y, 2.1, y % 28 === 4 ? PINK : GOLD_LIGHT);
  for (let x = 34; x <= 246; x += 14.2) s += circle(x, 358, 2.1, GOLD_LIGHT);
  s += lotusBody("kf1", 140, 30, 27) + lotusBody("kf2", 26, 366, 28) + lotusBody("kf3", 254, 366, 28);
  return { w: 280, h: 374, body: s };
}

export function divider() {
  let s = "";
  for (const k of [-1, 1]) {
    s += path(`M${95 + k * 26} 24Q${95 + k * 52} 16 ${95 + k * 70} 23T${95 + k * 92} 21`, "none", GOLD, 1.3);
    s += path(leafShape(95 + k * 46, 20, k * 62, 12, 3.6), "#5c8a48", "#a9bd6e", 0.6) + circle(95 + k * 76, 23, 2, PINK) + circle(95 + k * 92, 21, 1.6, GOLD);
  }
  s += lotusBody("kdv", 95, 27, 22);
  return { w: 190, h: 34, body: s };
}

/** one round medallion of a celebration: a ring of petals, a dark pool and the sign in gold and cream */
function medallion(k, icon) {
  let s = defs(rad(`ke${k}`, [[0, "#1d6068"], [1, "#0b2f37"]], 0.5, 0.38, 0.65), lin(`kp${k}`, [[0, "#fbd3da"], [0.5, "#ee83a7"], [1, "#b02f64"]]), lin(`kg${k}`, [[0, "#ffe9a8"], [0.5, "#d6ab4d"], [1, "#9c7427"]]));
  for (let i = 0; i < 16; i++) s += path(leafShape(66 + Math.sin((i * Math.PI) / 8) * 40, 66 - Math.cos((i * Math.PI) / 8) * 40, i * 22.5, 24, 9.5), `url(#kp${k})`, GOLD, 0.9);
  s += circle(66, 66, 49, `url(#ke${k})`, `stroke="url(#kg${k})" stroke-width="3.4"`) + circle(66, 66, 44, "none", `stroke="${GOLD}" stroke-width="0.8"`);
  s += icon(`url(#kg${k})`);
  return { w: 132, h: 132, body: s };
}
const flame = (x, y, k) => [[9, 26, "#ee8420"], [6, 18, "#ffbd3d"], [2.8, 10, "#fff3c4"]].map(([w, h, c]) => path(`M${x} ${y}C${x - w * k} ${y - 2} ${x - w * k} ${y - 11 * k} ${x} ${y - h * k}C${x + w * k} ${y - 11 * k} ${x + w * k} ${y - 2} ${x} ${y}Z`, c)).join("");
const icons = {
  haldi(g) {
    let s = path("M36 68H96C94 86 81 97 66 97C51 97 38 86 36 68Z", g, "#7a5a18", 1) + path("M56 97H76L80 104H52Z", g, "#7a5a18", 1);
    s += path("M42 68C46 50 58 46 66 52C76 44 88 54 90 68Z", "#f4b41f", "#ffe08a", 1.2) + `<ellipse cx="66" cy="68" rx="30" ry="4" fill="#e79a12"/>`;
    for (const [x, y] of [[54, 58], [68, 55], [78, 62], [62, 63]]) s += circle(x, y, 2, "#fff0b0");
    for (const x of [48, 60, 72, 84]) s += circle(x, 80, 2.4, CREAM);
    return s + path(leafShape(88, 52, 38, 22, 6), "#6fa04a", "#cbdc8e", 0.8);
  },
  mehndi(g) {
    let s = path("M56 104L54 91C49 85 42 78 39 71C38 67 44 65 47 69L54 76L53 51C53 45 60 45 60 51L62 70L63 43C63 38 70 38 70 43L71 70L73 47C73 42 80 42 80 47L80 72L83 57C84 52 91 53 90 59L87 84C86 92 82 95 81 104Z", g, "#7a5a18", 1);
    for (let i = 0; i < 8; i++) s += path(leafShape(68, 84, i * 45, 10, 2.8), "#8e2f16");
    for (const [x, y] of [[56.5, 52], [66.5, 45], [76.5, 49], [86.5, 59], [43, 70]]) s += circle(x, y, 2.3, "#8e2f16");
    return s + circle(68, 84, 2.6, CREAM) + path("M56 99H80", "none", "#8e2f16", 2);
  },
  sangeet(g) {
    let s = "";
    for (const k of [-1, 1]) {
      s += path(`M${66 - k * 28} 98L${66 + k * 24} 40`, "none", g, 6) + circle(66 + k * 25, 39, 5, PINK, `stroke="${CREAM}" stroke-width="1"`);
      for (const t of [0.28, 0.5, 0.72]) s += circle(66 - k * 28 + k * 52 * t, 98 - 58 * t, 3.4, t === 0.5 ? "#6fa04a" : ROSE);
      s += path(`M${66 - k * 28} 98q${-k * 4} 8 ${k * 2} 12`, "none", PINK, 1.6);
    }
    for (const [x, y] of [[66, 34], [36, 66], [96, 66], [66, 100]]) s += circle(x, y, 2.6, GOLD_LIGHT);
    return s;
  },
  dhol(g) {
    let s = path("M40 56C52 46 80 46 92 56V82C80 92 52 92 40 82Z", ROSE, "#ffd9a0", 1.2);
    for (let i = 0; i < 5; i++) s += path(`M${42 + i * 10} 56L${47 + i * 10} 86L${52 + i * 10} 56`, "none", GOLD_LIGHT, 1.4);
    for (const x of [40, 92]) s += `<ellipse cx="${x}" cy="69" rx="7" ry="14" fill="${CREAM}" stroke="${GOLD}" stroke-width="2.6"/>`;
    s += path("M48 30L70 47M84 30L62 47", "none", g, 3.4) + circle(48, 30, 3.6, GOLD_LIGHT) + circle(84, 30, 3.6, GOLD_LIGHT);
    return s + path("M40 80Q66 112 92 80", "none", g, 2);
  },
  mandap(g) {
    let s = path("M32 100H100V106H32Z", g) + path("M40 94H92V99H40Z", g);
    for (const x of [39, 52, 75, 88]) s += path(`M${x} 57H${x + 5}V94H${x}Z`, g, "#7a5a18", 0.8);
    s += path("M32 57C42 46 55 50 66 30C77 50 90 46 100 57Z", g, "#7a5a18", 1) + circle(66, 27, 3.6, GOLD_LIGHT);
    for (let x = 38; x <= 94; x += 8) s += path(leafShape(x, 57, 180, 8, 3), x % 16 === 6 ? PINK : "#f4b41f");
    return s + path("M55 94H77L73 87H59Z", "#a4501f") + flame(66, 88, 0.85);
  },
  varmala(g) {
    let s = "";
    for (const [cx, k] of [[52, 0], [80, 1]]) for (let i = 0; i < 18; i++) {
      const t = (i * Math.PI) / 9, x = cx + Math.sin(t) * 19, y = 63 - Math.cos(t) * 28;
      s += circle(x, y, 5, (i + k) % 3 === 0 ? CREAM : (i + k) % 3 === 1 ? PINK : ROSE, `stroke="${GOLD}" stroke-width="0.7"`) + circle(x, y, 1.5, "#f4b41f");
    }
    for (const x of [52, 80]) s += path(leafShape(x, 93, 180, 13, 4), g) + path(leafShape(x, 93, 145, 9, 3), "#6fa04a") + path(leafShape(x, 93, 215, 9, 3), "#6fa04a");
    return s;
  },
  diya(g) {
    let s = path("M36 72H96C92 90 80 98 66 98C52 98 40 90 36 72Z", g, "#7a5a18", 1) + `<ellipse cx="66" cy="72" rx="30" ry="6" fill="#8a5a16" stroke="${GOLD_LIGHT}" stroke-width="1.6"/>`;
    for (let i = -2; i <= 2; i++) s += circle(66 + i * 10, 83, 2.4, i % 2 ? CREAM : ROSE);
    for (const a of [-64, -34, 34, 64]) s += path(leafShape(66, 112, a, 22, 6), PINK, GOLD, 0.8);
    return s + flame(66, 72, 1.5);
  },
  kalash(g) {
    let s = "";
    for (const a of [-62, -32, 32, 62]) s += path(leafShape(66, 58, a, 27, 6.5), "#6fa04a", "#cbdc8e", 0.8);
    s += path("M55 50C55 30 66 30 66 22C66 30 77 30 77 50Z", "#a4501f", "#ffd9a0", 1) + path("M50 52H82L77 62H55Z", g, "#7a5a18", 1);
    s += path("M55 62C34 70 38 102 66 102C94 102 98 70 77 62Z", g, "#7a5a18", 1.2) + path("M52 102H80L84 108H48Z", g, "#7a5a18", 1) + path("M43 80Q66 90 89 80", "none", DEEP, 3.4);
    for (const x of [54, 66, 78]) s += circle(x, x === 66 ? 86 : 84, 2.6, CREAM);
    return s;
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k) => medallion(k, icons[k]);
