// The painted elephant of the Gaja design, side view facing right, as SVG on a board 260 x 280. All shapes are drawn here.
export const BOX = { w: 260, h: 280 };
/** the part of the board the trunk moves in: one frame of the sprite */
export const TRUNK_BOX = { x: 140, y: 0, w: 120, h: 280 };
export const FRAMES = 8;

export const INK = "#3a2433";
export const GOLD = "#e3ae3f";
const GOLD_D = "#a9761c";
const CRIMSON = "#9d0f2c";
const IVORY = "#fff4dc";

export const defs = `<defs>
<linearGradient id="skin" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="275"><stop offset="0" stop-color="#b3a7b4"/><stop offset=".55" stop-color="#968a9b"/><stop offset="1" stop-color="#776a7e"/></linearGradient>
<linearGradient id="far" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="275"><stop offset="0" stop-color="#6f6277"/><stop offset="1" stop-color="#5a4d63"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe39a"/><stop offset=".5" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>
<linearGradient id="silk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c01c3a"/><stop offset="1" stop-color="#7c0820"/></linearGradient>
<radialGradient id="pink" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#d99a9f" stop-opacity=".95"/><stop offset="1" stop-color="#b58a9c" stop-opacity=".2"/></radialGradient>
</defs>`;

const f = (n) => Math.round(n * 100) / 100;
const path = (d, fill, o = "") => `<path d="${d}" fill="${fill}" ${o}/>`;
const line = (d, col = INK, w = 1.6, o = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const dot = (x, y, r, fill) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"/>`;
const edge = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`;

/** small flower of dots */
export const flower = (x, y, r, petal = IVORY, heart = GOLD) => Array.from({ length: 8 }, (_, i) => dot(x + Math.cos((i * Math.PI) / 4) * r, y + Math.sin((i * Math.PI) / 4) * r, f(r * 0.36), petal)).join("") + dot(x, y, f(r * 0.46), heart);

/** points along a cubic */
export const cubic = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
const beads = (p, n, r, fill, from = 0, to = 1) => Array.from({ length: n }, (_, i) => { const [x, y] = cubic(p, from + ((to - from) * i) / (n - 1)); return dot(x, y, r, fill); }).join("");

function leg(x, top, w, foot, far) {
  const d = `M${x} ${top}C${x - 1} ${top + 40} ${x + 3} ${foot - 40} ${x + 1} ${foot - 16}C${x - 3} ${foot - 8} ${x - 4} ${foot - 2} ${x} ${foot}L${x + w} ${foot}C${x + w + 4} ${foot - 2} ${x + w + 3} ${foot - 8} ${x + w - 1} ${foot - 16}C${x + w - 3} ${foot - 40} ${x + w + 2} ${top + 40} ${x + w + 2} ${top}Z`;
  let s = path(d, far ? "url(#far)" : "url(#skin)", edge);
  // toenails
  for (let i = 0; i < 3; i++) { const cx = x + w * (0.34 + i * 0.3); s += path(`M${cx - 5} ${foot - 0.5}C${cx - 5} ${foot - 9} ${cx + 4} ${foot - 9} ${cx + 4} ${foot - 0.5}Z`, far ? "#cdbfae" : IVORY, `stroke="${INK}" stroke-width="1"`); }
  // anklet with little bells
  s += path(`M${x + 1} ${foot - 27}Q${x + w / 2} ${foot - 21} ${x + w} ${foot - 27}L${x + w} ${foot - 19}Q${x + w / 2} ${foot - 13} ${x + 1} ${foot - 19}Z`, "url(#gold)", `stroke="${INK}" stroke-width="1"`);
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; s += dot(x + w * t, foot - 13.6 - Math.abs(t - 0.5) * 6, 1.9, far ? GOLD_D : GOLD); }
  for (const k of [0.45, 0.6]) s += line(`M${x + 5} ${top + (foot - top) * k}q${w * 0.3} 4 ${w * 0.6} 0`, INK, 0.9, `opacity=".35"`);
  return s;
}

/** everything of the elephant except the trunk and the near tusk */
export function body() {
  let s = "";
  // far legs and far tusk
  s += leg(64, 160, 27, 265, true) + leg(150, 158, 27, 265, true);
  s += path("M190 138C198 156 214 166 232 160C220 158 208 149 203 134Z", "#e4d6bc", edge);
  // tail with its tuft
  s += line("M34 108C18 118 16 150 17 188", INK, 7.6) + line("M34 108C18 118 16 150 17 188", "#8d8192", 4.6);
  s += path("M17 180C8 192 8 214 14 226C16 214 18 214 19 224C23 214 26 196 17 180Z", INK);
  // body
  s += path("M30 128C28 84 66 60 108 63C134 60 164 68 180 92L178 168C168 184 150 190 134 188C112 196 82 196 66 186C46 188 32 170 30 150Z", "url(#skin)", edge);
  // near legs
  s += leg(33, 156, 35, 272, false) + leg(117, 160, 35, 272, false);
  s += path("M36 158C46 150 62 152 70 164L66 175L38 172Z", "url(#skin)") + path("M120 162C130 152 146 152 154 164L150 176L120 174Z", "url(#skin)");
  // the embroidered cloth on the back
  const cloth = "M52 68C76 58 114 57 142 70L147 146C150 156 144 160 134 164C110 176 76 176 56 162C48 156 46 150 46 140C44 114 46 88 52 68Z";
  s += path(cloth, "url(#silk)", edge);
  s += line("M58 71C82 63 112 63 137 74L141 147C112 170 78 170 52 147C50 120 51 92 58 71Z", "url(#gold)", 6);
  s += line("M64 77C84 70 108 70 131 80L134 142C110 160 82 160 59 142C57 120 58 96 64 77Z", IVORY, 2, `stroke-dasharray="0.5 5.6"`);
  // lotus medallion
  for (let i = 0; i < 12; i++) s += `<path d="M94 112C88 104 89 94 94 88C99 94 100 104 94 112Z" fill="url(#gold)" stroke="${GOLD_D}" stroke-width=".6" transform="rotate(${i * 30} 94 112)"/>`;
  s += dot(94, 112, 9.5, "#1f6b52") + flower(94, 112, 5.4);
  for (const [x, y] of [[70, 86], [118, 86], [68, 138], [120, 138]]) s += flower(x, y, 4.6, GOLD, IVORY);
  // fringe of tassels
  for (let i = 0; i < 10; i++) {
    const [x, y] = cubic([[53, 160], [76, 177], [112, 177], [142, 158]], i / 9);
    s += line(`M${f(x)} ${f(y)}l0 7`, GOLD, 1.4) + path(`M${f(x - 3.2)} ${f(y + 15)}C${f(x - 3)} ${f(y + 8)} ${f(x - 1)} ${f(y + 6)} ${f(x)} ${f(y + 6)}C${f(x + 1)} ${f(y + 6)} ${f(x + 3)} ${f(y + 8)} ${f(x + 3.2)} ${f(y + 15)}Z`, i % 2 ? "#1f6b52" : "#c01c3a") + dot(x, y + 6, 2, GOLD);
  }
  // head: two domes above, the root of the trunk in front
  s += path("M136 90C136 60 150 42 168 44C176 45 180 50 184 50C194 46 207 58 208 74C212 90 212 108 204 122C196 140 180 150 164 147C146 142 136 116 136 90Z", "url(#skin)", edge);
  // neck rope and bell
  s += line("M146 66C134 96 138 142 172 157", INK, 6) + line("M146 66C134 96 138 142 172 157", GOLD, 3.6) + beads([[146, 66], [134, 96], [138, 142], [172, 157]], 11, 2.6, IVORY);
  s += path("M168 156C161 160 163 170 158 177L181 177C176 170 178 160 171 156Z", "url(#gold)", edge) + dot(170, 179, 3, GOLD_D);
  // forehead cloth
  s += path("M170 46C188 42 205 56 207 76C209 86 207 92 204 97C198 92 194 86 193 79C190 68 184 60 172 56Z", "url(#silk)", `stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"`);
  s += beads([[174, 50], [192, 50], [201, 66], [202, 90]], 7, 1.6, IVORY) + flower(196, 66, 4, GOLD, "#1f6b52") + dot(204, 99, 3.2, GOLD);
  // crown tuft
  s += path("M166 45C162 34 168 30 172 24C173 32 180 34 176 45Z", "url(#gold)", `stroke="${INK}" stroke-width="1"`);
  s += `<g transform="translate(-1 -11)">`;
  // eye, with the painted line round it
  s += path("M171 93C176 86 186 86 191 92C185 97 176 98 171 93Z", IVORY, `stroke="${INK}" stroke-width="1.6"`) + dot(182.5, 92, 3.1, INK) + dot(183.6, 90.8, 0.9, "#fff");
  s += line("M168 92C175 80 190 82 196 92", CRIMSON, 2.2) + beads([[167, 84], [174, 73], [191, 74], [199, 85]], 9, 1.3, IVORY);
  s += line("M171 93C168 97 165 98 161 98", INK, 1.4);
  s += `</g>`;
  // the big ear, in front of the neck
  const ear = "M160 74C142 54 108 58 101 86C94 112 100 138 112 156C119 169 132 178 140 170C148 162 143 150 151 140C162 126 170 104 160 74Z";
  s += path(ear, "#3a2433", `opacity=".22" transform="translate(-5 6)"`) + path(ear, "url(#skin)", edge);
  s += path("M152 80C138 66 114 68 108 90C102 112 108 134 118 150C124 160 132 166 136 162C141 156 136 148 143 137C154 122 160 102 152 80Z", "url(#pink)");
  s += line("M154 77C139 62 112 64 105 88C98 112 104 137 115 154C121 164 131 171 137 167", CRIMSON, 3);
  s += line("M150 81C137 69 117 71 111 90C106 110 111 131 121 147C125 155 131 160 135 160", IVORY, 2.4, `stroke-dasharray="0.4 6"`);
  s += flower(128, 108, 8) + flower(128, 108, 3.4, CRIMSON, GOLD);
  s += line("M150 77C158 100 154 126 140 140", INK, 1.2, `opacity=".5"`);
  // earring
  s += line("M133 170l0 8", GOLD, 1.6) + path("M127 188C127 180 131 178 133 178C135 178 139 180 139 188Z", "url(#gold)", `stroke="${INK}" stroke-width=".8"`) + dot(133, 191, 2.2, IVORY);
  return s;
}

/* ── the trunk: a chain of short steps, each with its own heading, so that the raise bends like a real trunk ── */
const DOWN = [[0, 38], [0.2, 72], [0.5, 94], [0.72, 96], [0.86, 62], [1, -38]];
const UP = [[0, 34], [0.16, 12], [0.36, -58], [0.6, -96], [0.8, -102], [0.9, -68], [1, 4]];
const START = [190, 116];
const N = 36, LENGTH = 148;
const at = (keys, t) => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, x] = keys[i - 1], [b, y] = keys[i]; const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return x + (y - x) * (k * k * (3 - 2 * k) * 0.5 + k * 0.5); };

/** the middle line of the trunk, `k` 0 = hanging, 1 = raised */
export function spine(k) {
  const pts = [[...START]], dirs = [];
  let [x, y] = START;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = ((at(DOWN, t) * (1 - k) + at(UP, t) * k) * Math.PI) / 180;
    x += (Math.cos(a) * LENGTH) / N; y += (Math.sin(a) * LENGTH) / N;
    pts.push([x, y]); dirs.push(a);
  }
  dirs.push(dirs[dirs.length - 1]);
  return { pts, dirs };
}

export function trunk(k) {
  const { pts, dirs } = spine(k);
  const half = (i) => { const t = i / N; return 16.5 * (1 - t) ** 1.2 + 6.4; };
  const side = (i, s, grow = 0) => [f(pts[i][0] - Math.sin(dirs[i]) * s * (half(i) + grow)), f(pts[i][1] + Math.cos(dirs[i]) * s * (half(i) + grow))];
  const run = (s, from = 0) => pts.slice(from).map((_, j) => side(j + from, s).join(" ")).join("L");
  const tip = pts[N], a = dirs[N], hw = half(N);
  const cap = `C${f(tip[0] - Math.sin(a) * hw + Math.cos(a) * 8)} ${f(tip[1] + Math.cos(a) * hw + Math.sin(a) * 8)} ${f(tip[0] + Math.sin(a) * hw + Math.cos(a) * 8)} ${f(tip[1] - Math.cos(a) * hw + Math.sin(a) * 8)} ${side(N, -1).join(" ")}`;
  const back = pts.map((_, j) => side(N - j, -1).join(" ")).join("L");
  let s = dot(START[0] - 3, START[1], 17, "url(#skin)") + path(`M${run(1)}${cap}L${back}Z`, "url(#skin)");
  s += line(`M${run(1, 7)}${cap}L${pts.slice(4).map((_, j) => side(N - j, -1).join(" ")).join("L")}`, INK, 1.8);
  for (let i = 9; i < N - 2; i += 3) {
    const l = side(i, 1, -2), r = side(i, -1, -2), m = [(l[0] + r[0]) / 2 + Math.cos(dirs[i]) * 3, (l[1] + r[1]) / 2 + Math.sin(dirs[i]) * 3];
    s += line(`M${l.join(" ")}Q${f(m[0])} ${f(m[1])} ${r.join(" ")}`, INK, 0.9, `opacity=".3"`);
  }
  // painted flowers down the front of the trunk
  for (const i of [5, 12, 19]) s += flower(pts[i][0], pts[i][1], Math.max(2.6, half(i) * 0.34), i % 2 ? IVORY : GOLD, CRIMSON);
  s += line(`M${side(N - 1, 1, -3).join(" ")}Q${f(tip[0] + Math.cos(a) * 4)} ${f(tip[1] + Math.sin(a) * 4)} ${side(N - 1, -1, -3).join(" ")}`, "#8a5a6e", 2);
  // the near tusk, with its gold band
  s += path("M182 136C188 160 210 175 238 165C222 164 206 154 198 132Z", IVORY, edge);
  s += path("M184 143C190 145 196 143 201 139L203.500 145C198 150 192 152 186.500 151Z", "url(#gold)", `stroke="${INK}" stroke-width="1"`);
  return s;
}

/** an svg of one view of the board */
export const svg = (w, h, inner, px) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px[0]}" height="${px[1]}" viewBox="0 0 ${w} ${h}">${defs}${inner}</svg>`;
