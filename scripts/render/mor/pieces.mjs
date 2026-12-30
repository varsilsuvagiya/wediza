// The pictures of the Mor design, painted as SVG by our own code: the peacock feather, the bird, the medallion, borders and tiles.
// Every function returns a whole SVG document in design px; u = output px per design px.

const BLUE = "#0b4f6c", TEAL = "#0f8a8f", GOLD = "#b8903a", LIGHT = "#f4dc93", IVORY = "#fbf5e6";

const n = (v) => Math.round(v * 100) / 100;
const PI = Math.PI;
/** the same "random" numbers every time, so a new build draws the same pictures */
const dice = (seed) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 48271) >>> 0) % 2147483647; return s / 2147483647; }; };

export const svg = (w, h, u, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * u)}" height="${Math.round(h * u)}" viewBox="0 0 ${w} ${h}">${DEFS}${body}</svg>`;

const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("");
const DEFS = `<defs>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">${stops([[0, "#8a641d"], [0.25, "#e9cd7c"], [0.45, "#b8903a"], [0.65, "#fbeab0"], [1, "#8a641d"]])}</linearGradient>
<radialGradient id="copper" cx=".5" cy=".45" r=".55">${stops([[0, "#f0c25a"], [0.62, "#c4872c"], [0.86, "#8d6a1e"], [1, "#4f7a2c"]])}</radialGradient>
<radialGradient id="leaf" cx=".5" cy=".5" r=".55">${stops([[0, "#8fe0a8"], [0.7, "#2f9a6a"], [1, "#0f5a40"]])}</radialGradient>
<radialGradient id="turq" cx=".5" cy=".4" r=".6">${stops([[0, "#5fe3dc"], [0.6, "#14a8b8"], [1, "#0b6f8c"]])}</radialGradient>
<radialGradient id="heart" cx=".45" cy=".35" r=".7">${stops([[0, "#2a55c8"], [0.55, "#0f2a86"], [1, "#07123f"]])}</radialGradient>
<linearGradient id="breast" x1="0" y1="0" x2="1" y2="1">${stops([[0, "#1b77b8"], [0.45, "#14459c"], [1, "#071f57"]])}</linearGradient>
<radialGradient id="disc" cx=".4" cy=".32" r=".85">${stops([[0, "#1a7f91"], [0.6, BLUE], [1, "#062436"]])}</radialGradient>
<radialGradient id="ivorylit" cx=".5" cy=".4" r=".7">${stops([[0, "#fffdf5"], [0.75, "#fdf6e2"], [1, "#f3e4bd"]])}</radialGradient>
</defs>`;

const stroke = (d, color, w, o = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round"${o < 1 ? ` opacity="${n(o)}"` : ""}/>`;
const fill = (d, color, extra = "") => `<path d="${d}" fill="${color}" ${extra}/>`;
const circle = (x, y, r, color, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${color}" ${extra}/>`;
const ellipse = (x, y, rx, ry, color, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${color}" ${extra}/>`;
const bead = (x, y, r) => circle(x, y, r, "url(#gold)") + circle(x - r * 0.3, y - r * 0.32, r * 0.32, "#fff6d0");

/** the drop shape of the eye: round above, a little drawn in below */
const drop = (x, y, rx, ry) => `M${n(x)} ${n(y - ry)}C${n(x + rx * 0.72)} ${n(y - ry)} ${n(x + rx)} ${n(y - ry * 0.45)} ${n(x + rx)} ${n(y + ry * 0.05)}C${n(x + rx)} ${n(y + ry * 0.66)} ${n(x + rx * 0.45)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - rx * 0.45)} ${n(y + ry)} ${n(x - rx)} ${n(y + ry * 0.66)} ${n(x - rx)} ${n(y + ry * 0.05)}C${n(x - rx)} ${n(y - ry * 0.45)} ${n(x - rx * 0.72)} ${n(y - ry)} ${n(x)} ${n(y - ry)}Z`;
/** the dark heart of the eye, notched from below */
const heart = (x, y, r) => `M${n(x)} ${n(y + r * 0.45)}C${n(x - r * 0.45)} ${n(y + r * 1.25)} ${n(x - r * 1.25)} ${n(y + r * 0.6)} ${n(x - r)} ${n(y - r * 0.2)}C${n(x - r * 0.75)} ${n(y - r * 1.1)} ${n(x + r * 0.75)} ${n(y - r * 1.1)} ${n(x + r)} ${n(y - r * 0.2)}C${n(x + r * 1.25)} ${n(y + r * 0.6)} ${n(x + r * 0.45)} ${n(y + r * 1.25)} ${n(x)} ${n(y + r * 0.45)}Z`;

/** the eye of a peacock feather, centre (x,y), half width r */
export function eye(x, y, r) {
  return fill(drop(x, y, r, r * 1.28), "url(#copper)") + fill(drop(x, y + r * 0.04, r * 0.82, r * 1.05), "url(#leaf)") +
    fill(drop(x, y + r * 0.14, r * 0.66, r * 0.82), "#b7862a") + fill(drop(x, y + r * 0.16, r * 0.6, r * 0.75), "url(#turq)") +
    fill(heart(x, y + r * 0.22, r * 0.4), "url(#heart)") + ellipse(x - r * 0.14, y + r * 0.02, r * 0.1, r * 0.14, "#9fc4ff", `opacity=".55"`);
}

const BARBS = ["#0f6b4c", "#178a5c", "#0f7f82", "#5d7f2a", "#8d7a26", "#1f9a76", "#0b5f74", "#a8892f"];
/**
 * One feather standing on (50,420), its eye near (50,74). Barbs leave the quill in pairs and sweep upwards; round the eye they fan out into a
 * full, soft head.
 */
export function featherBody(seed = 3) {
  const rnd = dice(seed * 977), pick = () => BARBS[Math.floor(rnd() * BARBS.length)];
  let s = "";
  // the loose barbs along the quill
  for (let y = 402; y > 112; y -= 2.5) {
    const t = (402 - y) / 290, len = 9 + 36 * Math.pow(t, 0.75);
    for (const side of [-1, 1]) {
      const l = len * (0.78 + rnd() * 0.34), ex = 50 + side * l * 0.84, ey = y - l * (0.86 + rnd() * 0.3);
      const d = `M50 ${n(y)}Q${n(50 + side * l * 0.5)} ${n(y - l * 0.2 + rnd() * 3)} ${n(ex)} ${n(ey)}`;
      s += stroke(d, pick(), 1.15, 0.74 + rnd() * 0.24);
      if (rnd() < 0.3) s += stroke(d, rnd() < 0.5 ? "#d7b24e" : "#37c2a6", 0.45, 0.75);
    }
  }
  // the head of the feather
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i <= 92; i++) {
      const a = (-152 + (304 * i) / 92) * (PI / 180), l = (ring ? 40 : 58) * (0.86 + rnd() * 0.18) * (1 - 0.22 * Math.abs(a) / 2.7);
      const x0 = 50 + Math.sin(a) * 8, y0 = 86 - Math.cos(a) * 8, x1 = 50 + Math.sin(a) * Math.min(l, 47), y1 = 80 - Math.cos(a) * l * 1.14;
      s += stroke(`M${n(x0)} ${n(y0)}Q${n((x0 + x1) / 2 + Math.sin(a) * 4)} ${n((y0 + y1) / 2 + 5)} ${n(x1)} ${n(y1)}`, ring ? (rnd() < 0.5 ? "#0f6b4c" : "#0b5f74") : pick(), ring ? 1.5 : 1.05, 0.8 + rnd() * 0.2);
      if (!ring && rnd() < 0.34) s += circle(x1, y1, 0.8, "#e2c065", `opacity=".85"`);
    }
  s += eye(50, 74, 27);
  // fine barbs over the eye, so that it is feather and not enamel
  for (let i = 0; i < 70; i++) {
    const a = (-140 + rnd() * 280) * (PI / 180), r0 = 16 + rnd() * 9, r1 = r0 + 7 + rnd() * 9;
    s += stroke(`M${n(50 + Math.sin(a) * r0)} ${n(80 - Math.cos(a) * r0 * 1.2)}L${n(50 + Math.sin(a) * r1)} ${n(78 - Math.cos(a) * r1 * 1.22)}`, rnd() < 0.5 ? "#e9cd7c" : "#0f6b4c", 0.55, 0.6);
  }
  // the quill
  s += fill("M48.4 420C49 300 49.2 190 49.8 98L50.4 98C51 190 51 300 51.8 420Z", "#c9ab5c");
  s += stroke("M50 418C49.9 300 49.8 200 50 104", "#fbeab0", 0.6, 0.9);
  return s;
}

/** the feather on its own, with a soft shadow so that one stands clear of the next */
export function feather(u) {
  const body = featherBody();
  return svg(100, 420, u, `<filter id="sh" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.4"/><feOffset dy="1.5"/><feComponentTransfer><feFuncA type="linear" slope=".3"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#sh)">${body}</g>`);
}

/** a small scale of the breast feathers */
const scale = (x, y, r, col, o = 1) => stroke(`M${n(x - r)} ${n(y)}C${n(x - r)} ${n(y + r * 1.25)} ${n(x + r)} ${n(y + r * 1.25)} ${n(x + r)} ${n(y)}`, col, r * 0.24, o);

/** the bird from the front: crest, head, the long blue neck and the breast; 240 by 250, the head at (120,62) */
export function peacockBody() {
  const rnd = dice(41);
  let s = "";
  // folded wings at the sides, barred in bronze and cream
  for (const m of [1, -1]) {
    let w = fill("M92 150C56 156 28 190 22 250L98 250C92 214 92 180 92 150Z", "#7a5a22");
    for (let row = 0; row < 8; row++)
      for (let k = 0; k < 6; k++) {
        const x = 40 + k * 11 + (row % 2) * 5 - row * 2.2, y = 172 + row * 10;
        if (x < 92 - row * 0.5 && x > 66 - row * 6) w += scale(x, y, 5.6, row % 2 ? "#f0dcae" : "#2a1b06", 0.85);
      }
    s += `<g transform="matrix(${m} 0 0 1 ${m > 0 ? 0 : 240} 0)">${w}</g>`;
  }
  const neck = "M106 66C102 96 116 112 98 140C76 172 66 208 74 250L166 250C174 208 164 172 142 140C124 112 138 96 134 66Z";
  s += `<clipPath id="neck"><path d="${neck}"/></clipPath>` + fill(neck, "url(#breast)");
  let tex = "";
  for (let row = 0; row < 30; row++)
    for (let k = 0; k < 18; k++) {
      const x = 62 + k * 7.4 + (row % 2) * 3.7, y = 72 + row * 6.1, r = 2.6 + row * 0.06;
      tex += scale(x, y, r, row > 20 ? (rnd() < 0.5 ? "#1fa68a" : "#c9a648") : rnd() < 0.5 ? "#35b4d8" : "#2a6ad0", 0.3 + rnd() * 0.5);
    }
  tex += ellipse(108, 150, 15, 66, "#6fd0f0", `opacity=".16" transform="rotate(14 108 150)"`) + ellipse(166, 200, 34, 90, "#04102e", `opacity=".4"`);
  s += `<g clip-path="url(#neck)">${tex}</g>`;
  // crest
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.27, x = 120 + Math.sin(a) * 42, y = 46 - Math.cos(a) * 40;
    s += stroke(`M${n(120 + i * 2)} 46Q${n(120 + Math.sin(a) * 20)} ${n(30 - Math.cos(a) * 4)} ${n(x)} ${n(y)}`, "#0b4f6c", 1.3);
    s += ellipse(x, y, 4.4, 6, "url(#turq)", `transform="rotate(${n(a * 57)} ${n(x)} ${n(y)})"`) + circle(x, y + 0.6, 2.2, "url(#heart)") + circle(x, y - 3.4, 1, "#f4dc93");
  }
  // head
  s += fill("M120 38C104 38 98 52 101 66C104 80 112 86 120 86C128 86 136 80 139 66C142 52 136 38 120 38Z", "url(#breast)");
  for (let i = 0; i < 26; i++) s += scale(106 + rnd() * 28, 42 + rnd() * 14, 2, "#3fc4dc", 0.55);
  // round open eyes, each between two thin cream stripes
  for (const m of [-1, 1]) {
    const x = 120 + m * 10.5;
    s += stroke(`M${x - m * 5} 54.5Q${x + m * 1} 51 ${x + m * 8} 56`, "#fdf9ea", 2.2);
    s += stroke(`M${x - m * 4} 68Q${x + m * 2} 69.5 ${x + m * 8} 65`, "#fdf9ea", 1.8);
    s += circle(x, 61, 4, "url(#gold)") + circle(x, 61, 3.1, "#0a0a14") + circle(x - 1, 59.8, 1.1, "#ffffff");
  }
  s += fill("M112 66C116 63 124 63 128 66C126 76 122 84 120 87C118 84 114 76 112 66Z", "url(#gold)") + stroke("M120 68L120 84", "#6d4a12", 0.8);
  // a jewelled collar
  s += stroke("M103 112C112 126 128 126 137 112", "url(#gold)", 3.4);
  for (let i = 0; i <= 6; i++) { const t = i / 6; s += bead(106 + 28 * t, 118 + Math.sin(t * PI) * 9, 2.2); }
  s += fill(drop(120, 135, 4.4, 6), "#c0304f") + circle(118.6, 133, 1.3, "#ffd5dd");
  return s;
}
export const peacock = (u) => svg(240, 250, u, peacockBody());

/** the ivory oval the names stand in: 290 by 330, clear inside an oval of 122 by 142 */
export function medallionBody() {
  const cx = 145, cy = 165;
  let s = `<filter id="drop" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`;
  s += ellipse(cx, cy + 6, 136, 156, "#031a26", `opacity=".45" filter="url(#drop)"`);
  s += ellipse(cx, cy, 138, 158, "url(#gold)") + ellipse(cx, cy, 133, 153, BLUE) + ellipse(cx, cy, 127, 147, "url(#gold)") + ellipse(cx, cy, 123.5, 143.5, "url(#ivorylit)");
  for (let i = 0; i < 64; i++) { const a = (i / 64) * PI * 2; s += bead(cx + Math.sin(a) * 130, cy - Math.cos(a) * 150, 1.9); }
  s += `<ellipse cx="${cx}" cy="${cy}" rx="117" ry="137" fill="none" stroke="${GOLD}" stroke-width=".8"/>`;
  // a jewel of three small eyes at the head and the foot
  for (const [y, m] of [[cy - 154, 1], [cy + 154, -1]]) {
    for (const k of [-1, 1]) s += `<g transform="rotate(${k * 42 * m} ${cx} ${y + m * 6})">${eye(cx, y - m * 4, 6)}</g>`;
    s += circle(cx, y, 10.5, "url(#gold)") + eye(cx, y - 1, 6.6);
  }
  return s;
}
export const medallion = (u) => svg(290, 330, u, medallionBody());

/** a feather scaled to any size: foot at (x,y), length len, turned by deg */
export const place = (x, y, len, deg, body = featherBody()) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)}) scale(${n(len / 420)}) translate(-50 -420)">${body}</g>`;

/** ivory paper with faint small eyes, repeats both ways */
export function paper(u) {
  const rnd = dice(5);
  let s = `<rect width="390" height="390" fill="${IVORY}"/>`;
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * 386 + 2, y = rnd() * 386 + 2;
    s += stroke(`M${n(x)} ${n(y)}l${n(rnd() * 4 - 2)} ${n(rnd() * 4 - 2)}`, rnd() < 0.55 ? "#e8d7ac" : "#ffffff", 0.8, 0.7);
  }
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5; i++) {
      const x = i * 78 + (j % 2) * 39 + 20, y = j * 78 + 39;
      s += `<g opacity=".34" fill="none" stroke="#c9ab5c" stroke-width=".8"><path d="${drop(x, y, 6, 8)}"/><path d="${heart(x, y + 1.6, 2.4)}"/><path d="M${x} ${y + 8}v9"/></g>`;
    }
  return svg(390, 390, u, s);
}

/** deep peacock blue silk with rows of gold scallops, repeats both ways */
export function silk(u) {
  let s = `<rect width="240" height="240" fill="#073a50"/>`;
  for (let j = -1; j <= 12; j++)
    for (let i = -1; i <= 8; i++) {
      const x = i * 30 + (j % 2 ? 15 : 0), y = j * 20;
      s += stroke(`M${x - 15} ${y}C${x - 14} ${y + 24} ${x + 14} ${y + 24} ${x + 15} ${y}`, "#0f5f72", 1.2, 0.8);
      s += stroke(`M${x - 9} ${y + 3}C${x - 8} ${y + 17} ${x + 8} ${y + 17} ${x + 9} ${y + 3}`, "#0c5063", 0.9);
      s += circle(x, y + 10, 1.3, "#8d7a3a");
    }
  return svg(240, 240, u, s);
}

/** a gold cord with hanging eyes and beads, repeats every 390 */
export function toran(u) {
  let s = "";
  for (let i = -1; i <= 10; i++) {
    const x = i * 39;
    s += stroke(`M${x} 6Q${x + 19.5} 18 ${x + 39} 6`, "url(#gold)", 2);
    for (let k = 1; k < 4; k++) s += bead(x + 9.75 * k, 6 + 12 * (1 - (k / 2 - 1) ** 2) + 3, 1.9);
  }
  for (let i = 0; i <= 10; i++) {
    const x = i * 39;
    for (const a of [-44, -22, 0, 22, 44]) s += stroke(`M${x} 8Q${x + a * 0.14} 22 ${n(x + Math.sin((a * PI) / 180) * 24)} ${n(8 + Math.cos((a * PI) / 180) * 30)}`, a % 44 ? "#12704f" : "#0f8a8f", 1.1, 0.9);
    s += `<g transform="rotate(180 ${x} 30)">${eye(x, 30, 8)}</g>` + bead(x, 7, 4.4) + bead(x, 47, 2.6);
    s += stroke(`M${x + 19.5} 18v16`, "url(#gold)", 1) + bead(x + 19.5, 24, 2) + fill(drop(x + 19.5, 38, 3.4, 4.8), "url(#gold)");
  }
  return svg(390, 56, u, s);
}

/** the runner at the foot: half fans of eyes on a blue band between gold lines, repeats every 390 */
export function border(u) {
  let s = `<rect x="0" y="22" width="390" height="68" fill="url(#disc)"/><rect x="0" y="22" width="390" height="68" fill="#073a50" opacity=".65"/>`;
  const body = featherBody(8);
  for (let i = 0; i <= 5; i++) {
    const x = i * 78;
    for (const a of [-66, -33, 33, 66, 0]) s += place(x, 92, a ? 66 : 74, a, body);
    s += circle(x, 92, 13, "url(#gold)") + circle(x, 92, 8, BLUE);
  }
  for (const [y, h] of [[20, 4], [84, 3], [88, 2]]) s += `<rect x="0" y="${y}" width="390" height="${h}" fill="url(#gold)"/>`;
  for (let x = 6.5; x < 390; x += 13) s += bead(x, 15, 2.2);
  return svg(390, 90, u, s);
}

/** the arched frame of a photograph, 280 by 374, open in the middle */
export function frame(u) {
  const arch = (d) => `M${d} ${374 - d}V${n(120 + d * 0.25)}C${d} ${n(56 + d * 0.6)} ${n(84 + d * 0.3)} ${d} 140 ${d}C${n(196 - d * 0.3)} ${d} ${280 - d} ${n(56 + d * 0.6)} ${280 - d} ${n(120 + d * 0.25)}V${374 - d}Z`;
  const band = (a, b, col) => `<path d="${arch(a)}${arch(b)}" fill="${col}" fill-rule="evenodd"/>`;
  let s = band(5, 25, "url(#gold)") + band(9, 21, BLUE) + band(14, 16, TEAL);
  for (let y = 134; y < 350; y += 17) for (const x of [15, 265]) s += bead(x, y, 2.6);
  for (let x = 32; x < 252; x += 18) s += bead(x, 359, 2.6);
  const body = featherBody(5);
  for (const a of [-64, -34, 34, 64, 0]) s += place(140, 42, a ? 34 : 40, a, body);
  s += circle(140, 41, 8, "url(#gold)") + circle(140, 41, 4.4, "#c0304f");
  for (const x of [22, 258]) s += circle(x, 352, 15, "url(#gold)") + eye(x, 351, 9);
  return svg(280, 374, u, s);
}

/** two feathers lying tip outwards from a jewel */
export function divider(u) {
  const body = featherBody(7);
  const s = place(95, 20, 88, -90, body) + place(95, 20, 88, 90, body) + circle(95, 20, 9, "url(#gold)") + circle(95, 20, 5, BLUE) + circle(93.4, 18.4, 1.4, "#bfe6ff");
  return svg(190, 40, u, s);
}

/** one eye on a round of fine barbs: the mark of one ceremony */
export function mark(u) {
  let s = circle(32, 32, 31, IVORY);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * PI * 2;
    s += stroke(`M${n(32 + Math.sin(a) * 16)} ${n(32 - Math.cos(a) * 18)}Q${n(32 + Math.sin(a + 0.16) * 25)} ${n(32 - Math.cos(a + 0.16) * 25)} ${n(32 + Math.sin(a) * 30)} ${n(32 - Math.cos(a) * 30)}`, i % 2 ? "#12704f" : "#0f8a8f", 1.5);
  }
  return svg(64, 64, u, s + eye(32, 31, 16));
}

const petal = (x, y, a, l, w, col) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${a})" d="M0 0C${w * 1.2} ${-l * 0.2} ${w} ${-l * 0.7} 0 ${-l}C${-w} ${-l * 0.7} ${-w * 1.2} ${-l * 0.2} 0 0Z" fill="${col}"/>`;
const G = "url(#gold)";
const flame = (x, y, k) => [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]].map(([w, h, c]) => fill(`M${x} ${y}C${n(x - w * k)} ${y - 2} ${n(x - w * k)} ${y - 12} ${x} ${n(y - h * k)}C${n(x + w * k)} ${y - 12} ${n(x + w * k)} ${y - 2} ${x} ${y}Z`, c)).join("");
const flower = (x, y, r, col) => Array.from({ length: 8 }, (_, i) => petal(x, y, i * 45, r, r * 0.4, col)).join("") + circle(x, y, r * 0.42, "#f7c93a");
const icons = {
  haldi: () => [-70, -40, 40, 70].map((a) => petal(66, 86, a, 34, 8, "#3f9a4c")).join("") + fill("M44 76C50 56 58 60 66 52C74 60 84 56 88 76Z", "#f7bd1e") + fill("M36 74H96C93 92 80 102 66 102C52 102 39 92 36 74Z", G) + `<rect x="50" y="103" width="32" height="5" fill="${G}"/>` + [52, 66, 80].map((x) => circle(x, 86, 3, "#c0304f")).join(""),
  mehndi: () => fill("M55 108L53 92C48 86 40 78 37 71C36 67 42 65 46 69L53 77L52 50C52 44 59 44 59 50L61 71L62 42C62 37 69 37 69 42L70 71L72 46C72 41 79 41 79 46L79 73L82 57C83 52 90 53 89 59L86 85C85 93 81 96 80 108Z", "#f6dcb4") + Array.from({ length: 8 }, (_, i) => petal(68, 85, i * 45, 10, 2.8, "#8a3216")).join("") + [[55.5, 51], [65.5, 44], [75.5, 48], [85.5, 59], [42, 70]].map(([x, y]) => circle(x, y, 2.6, "#8a3216")).join(""),
  sangeet: () => [-1, 1].map((k) => stroke(`M${66 - k * 28} 104L${66 + k * 26} 48`, G, 6) + [0.3, 0.55, 0.8].map((t) => circle(66 - k * 28 + k * 54 * t, 104 - 56 * t, 3.8, t === 0.55 ? "#3f9a4c" : "#d6457a")).join("") + circle(66 + k * 28, 45, 6, "#d6457a") + stroke(`M${66 + k * 30} 50q${k * 6} 10 ${k * 2} 20`, "#f7bd1e", 2)).join("") + [[66, 40], [40, 74], [92, 74]].map(([x, y]) => bead(x, y, 3.4)).join(""),
  dhol: () => fill("M38 62C51 51 81 51 94 62V90C81 103 51 103 38 90Z", "#c0304f") + Array.from({ length: 6 }, (_, i) => stroke(`M${42 + i * 9.6} 58L${46.8 + i * 9.6} 97L${51.6 + i * 9.6} 58`, "#fbeab0", 1.6)).join("") + [39, 93].map((x) => ellipse(x, 76, 7, 16, G) + ellipse(x, 76, 4, 12, "#fdf6e2")).join("") + stroke("M42 40L68 57M90 40L64 57", G, 3.6) + bead(41, 40, 4) + bead(91, 40, 4),
  mandap: () => `<rect x="34" y="100" width="64" height="5" fill="${G}"/><rect x="28" y="106" width="76" height="5" fill="${G}"/>` + [39, 54, 72, 87].map((x) => `<rect x="${x}" y="64" width="6" height="36" fill="${G}"/>`).join("") + fill("M30 64C38 50 52 54 66 34C80 54 94 50 102 64Z", G) + Array.from({ length: 8 }, (_, i) => petal(38 + i * 8, 63, 180, 9, 3.4, i % 2 ? "#f7bd1e" : "#ee8a1c")).join("") + bead(66, 31, 4.4) + flame(66, 99, 0.75),
  varmala: () => Array.from({ length: 22 }, (_, i) => { const t = (i / 22) * PI * 2; return flower(66 + Math.sin(t) * 28, 70 - Math.cos(t) * 31, 7.6, ["#d6457a", "#fbf5e6", "#ee8a1c"][i % 3]); }).join("") + [-26, 0, 26].map((a) => petal(66, 101, 180 + a, 15, 3.6, "#f4dc93")).join(""),
  diya: () => [-75, -48, 48, 75].map((a) => petal(66, 100, a, 33, 8, "#3f9a4c")).join("") + fill("M36 80H96C92 97 80 104 66 104C52 104 40 97 36 80Z", G) + ellipse(66, 80, 30, 5, "#8a641d") + [-2, -1, 0, 1, 2].map((i) => circle(66 + i * 9, 91, 2.4, "#c0304f")).join("") + flame(66, 79, 1.45),
  kalash: () => [-58, -28, 28, 58].map((a) => petal(66, 68, a, 32, 7.4, "#3f9a4c")).join("") + fill("M54 58C54 32 78 32 78 58Z", "#8a5a2a") + `<rect x="50" y="59" width="32" height="7" fill="${G}"/>` + fill("M56 68C34 78 41 106 66 106C91 106 98 78 76 68Z", G) + `<rect x="51" y="105" width="30" height="5" fill="${G}"/>` + [54, 66, 78].map((x) => circle(x, 87, 3.6, "#c0304f")).join(""),
};
export const EVENTS = Object.keys(icons);
/** a round of blue enamel in a ring of small eyes, the sign of the celebration on it */
export function event(name, u) {
  let s = "";
  for (let i = 0; i < 20; i++) s += `<g transform="rotate(${i * 18} 66 66)">${eye(66, 9, 6)}</g>`;
  s += circle(66, 67, 55, "url(#gold)") + circle(66, 66, 51, "url(#disc)") + `<circle cx="66" cy="66" r="47" fill="none" stroke="${LIGHT}" stroke-width=".9" stroke-dasharray="1.5 4"/>`;
  return svg(132, 132, u, s + `<g transform="translate(66 68) scale(.86) translate(-66 -72)">${icons[name]()}</g>`);
}

/**
 * The first screen without words, on a board 390 wide and 740 high, for the list of designs. The same places as the page's stage
 * (mor.css and parts.tsx): the tail stands on (195,560), the oval is centred on (195,345), the bird's head comes up below it.
 */
export function coverScene(u, w = 390, h = 693) {
  const body = featherBody();
  let s = `<rect width="${w}" height="${h}" fill="${IVORY}"/>`;
  s += `<g transform="translate(0 ${n((h - 740) * 0.45)})">`;
  for (const [count, spread, len] of TAIL) for (let i = 0; i < count; i++) s += place(195, 560, len, -spread + (2 * spread * i) / (count - 1), body);
  s += `<g transform="translate(50 180)">${medallionBody()}</g><g transform="translate(75 490)">${peacockBody()}</g></g>`;
  return svg(w, h, u, s);
}
/** the rings of the tail: how many, how far to each side, how long (the same numbers as parts.tsx) */
export const TAIL = [[13, 108, 430], [12, 99, 345], [11, 88, 262]];
