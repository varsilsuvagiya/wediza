// The pictures of the Mogra design: white jasmine by moonlight. Every shape is written here as SVG.
const n = (v) => Math.round(v * 100) / 100;
/** a steady "random" number 0..1 from two whole numbers */
const rnd = (i, j = 0) => {
  const x = Math.sin(i * 127.1 + j * 311.7 + 11.3) * 43758.5453;
  return x - Math.floor(x);
};

const DEFS = `<defs>
  <linearGradient id="petal" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c9d9c4"/><stop offset=".45" stop-color="#f4f6ee"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
  <linearGradient id="bud" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef2e8"/><stop offset="1" stop-color="#b7cdc2"/></linearGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f7a5a"/><stop offset="1" stop-color="#1f5446"/></linearGradient>
  <radialGradient id="heart"><stop offset="0" stop-color="#e8c25a"/><stop offset=".6" stop-color="#e6dc9a"/><stop offset="1" stop-color="#dfe8c8" stop-opacity="0"/></radialGradient>
</defs>`;

/** a picture w by h design px at u output px per design px */
const svg = (w, h, u, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * u)}" height="${Math.round(h * u)}" viewBox="0 0 ${w} ${h}">${DEFS}${body}</svg>`;

/** one open jasmine blossom */
function flower(x, y, r, turn = 0, petals = 7) {
  const one = `<path d="M0 0C${n(r * 0.42)} ${n(-r * 0.25)} ${n(r * 0.4)} ${n(-r * 0.92)} 0 ${n(-r)}C${n(-r * 0.4)} ${n(-r * 0.92)} ${n(-r * 0.42)} ${n(-r * 0.25)} 0 0Z" fill="url(#petal)" stroke="#9fbcb0" stroke-width="${n(Math.max(0.25, r * 0.035))}"/><path d="M0 ${n(-r * 0.15)}Q${n(r * 0.04)} ${n(-r * 0.5)} 0 ${n(-r * 0.78)}" fill="none" stroke="#b9cfc2" stroke-width="${n(r * 0.03)}"/>`;
  let out = "";
  for (let i = 0; i < petals; i++) out += `<g transform="rotate(${n(turn + (i * 360) / petals)})">${one}</g>`;
  return `<g transform="translate(${n(x)} ${n(y)})">${out}<circle r="${n(r * 0.3)}" fill="url(#heart)"/><circle r="${n(r * 0.09)}" fill="#c9a23c"/></g>`;
}

/** a closed bud, its stalk at (x,y), pointing at angle a (0 = up) */
function bud(x, y, a, l) {
  const w = l * 0.27;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})"><path d="M0 0C${n(w * 0.5)} ${n(-l * 0.2)} ${n(w * 1.35)} ${n(-l * 0.58)} 0 ${n(-l)}C${n(-w * 1.35)} ${n(-l * 0.58)} ${n(-w * 0.5)} ${n(-l * 0.2)} 0 0Z" fill="url(#bud)" stroke="#a7c0b4" stroke-width="${n(l * 0.02)}"/><path d="M${n(-w * 0.15)} ${n(-l * 0.25)}Q${n(w * 0.45)} ${n(-l * 0.55)} 0 ${n(-l * 0.95)}" fill="none" stroke="#b4c9bd" stroke-width="${n(l * 0.035)}"/><path d="M0 ${n(l * 0.06)}C${n(w * 0.9)} ${n(-l * 0.04)} ${n(w * 0.6)} ${n(-l * 0.26)} ${n(w * 0.45)} ${n(-l * 0.3)}Q0 ${n(-l * 0.12)} ${n(-w * 0.45)} ${n(-l * 0.3)}C${n(-w * 0.6)} ${n(-l * 0.26)} ${n(-w * 0.9)} ${n(-l * 0.04)} 0 ${n(l * 0.06)}Z" fill="#5d8f66"/></g>`;
}

function leaf(x, y, a, l, w = l * 0.27) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})"><path d="M0 0C${n(w * 1.3)} ${n(-l * 0.22)} ${n(w)} ${n(-l * 0.75)} 0 ${n(-l)}C${n(-w)} ${n(-l * 0.75)} ${n(-w * 1.3)} ${n(-l * 0.22)} 0 0Z" fill="url(#leaf)"/><path d="M0 0L0 ${n(-l * 0.86)}" stroke="#7fae8a" stroke-width="${n(l * 0.025)}" fill="none" opacity=".7"/></g>`;
}

const thread = (d, w = 1.1) => `<path d="${d}" fill="none" stroke="#b9c9bd" stroke-width="${w}" opacity=".85"/>`;

/** one strand of threaded buds, repeats every 240 downwards */
export function strand(u) {
  let b = thread("M16 -4L16 244", 1);
  for (let i = -1; i <= 11; i++) {
    const k = (i + 12) % 12, y = i * 20 + 12;
    if (k % 6 === 3) b += bud(16, y - 4, -112, 13) + bud(16, y - 4, 112, 13) + flower(16, y, 10.5, rnd(k) * 60);
    else {
      b += bud(16, y + 4, -38 - rnd(k, 1) * 24, 15 + rnd(k, 2) * 3) + bud(16, y + 4, 38 + rnd(k, 3) * 24, 15 + rnd(k, 4) * 3);
      b += bud(16, y + 9, k % 2 ? 9 : -9, 12);
    }
  }
  return svg(32, 240, u, b);
}

/** the knot of blossoms at the end of a strand */
export function tassel(u) {
  let b = thread("M28 0L28 18", 1);
  b += leaf(28, 24, -122, 24) + leaf(28, 24, 122, 24);
  b += bud(28, 30, 180, 30) + bud(24, 28, 152, 24) + bud(32, 28, 208, 24);
  b += flower(19, 25, 11, 12) + flower(37, 25, 11, 40) + flower(28, 19, 14, 3);
  return svg(56, 64, u, b);
}

/** the gajra swags across the top, repeats every 390 */
export function swag(u) {
  const garland = (x0, x1, y0, dip, seed) => {
    let b = "";
    const at = (t) => [x0 + (x1 - x0) * t, y0 + dip * 4 * t * (1 - t)];
    const count = Math.round((x1 - x0) / 5.5);
    for (let i = 0; i <= count; i++) {
      const [x, y] = at(i / count);
      const side = i % 2 ? 1 : -1;
      b += bud(x, y, 180 + side * (30 + rnd(i, seed) * 45), 12 + rnd(i, seed + 1) * 3) + bud(x, y, side * (35 + rnd(i, seed + 2) * 30), 9 + rnd(i, seed + 3) * 2);
      if (i % 7 === 3) b += flower(x, y + 2, 7, rnd(i, seed) * 70);
    }
    return b;
  };
  let back = "", front = "";
  back += garland(0, 195, 8, 17, 3) + garland(195, 390, 8, 17, 7);
  for (const x of [0, 195, 390]) {
    front += leaf(x, 9, -118, 30) + leaf(x, 9, 118, 30) + leaf(x, 11, 164, 24) + leaf(x, 11, -164, 24);
    front += thread(`M${x} 10L${x} 62`);
    for (let i = 0; i < 4; i++) front += bud(x, 30 + i * 11, 140, 11) + bud(x, 30 + i * 11, 220, 11);
    front += flower(x, 66, 8, 20) + bud(x, 70, 180, 16) + flower(x, 12, 13, x ? 8 : 8) + flower(x - 14, 14, 8, 30) + flower(x + 14, 14, 8, 30);
  }
  return svg(390, 90, u, back + front);
}

/** the jasmine bush at the foot of the night, repeats every 390 */
export function foot(u) {
  let dark = "", mid = "", light = "";
  const wrap = (fn, x) => fn(x) + (x < 60 ? fn(x + 390) : "") + (x > 330 ? fn(x - 390) : "");
  for (let i = 0; i < 90; i++) {
    const x = rnd(i, 1) * 390, y = 172 - rnd(i, 2) * 52, a = (rnd(i, 3) - 0.5) * 150, l = 26 + rnd(i, 4) * 26;
    dark += wrap((X) => `<g opacity=".92">${leaf(X, y, a, l)}</g>`, x);
  }
  for (let i = 0; i < 34; i++) {
    const x = rnd(i, 5) * 390, h = 40 + rnd(i, 6) * 72, lean = (rnd(i, 7) - 0.5) * 46, y = 170;
    mid += wrap((X) => `<path d="M${n(X)} ${y}Q${n(X + lean * 0.1)} ${n(y - h * 0.6)} ${n(X + lean)} ${n(y - h)}" fill="none" stroke="#3d6f56" stroke-width="1.4"/>${leaf(X + lean * 0.35, y - h * 0.6, lean > 0 ? -62 : 62, 22)}${bud(X + lean, y - h, lean * 0.6, 14)}${bud(X + lean * 0.9, y - h * 0.94, lean * 0.6 + 42, 11)}`, x);
  }
  for (let i = 0; i < 26; i++) {
    const x = (i * 390) / 26 + rnd(i, 8) * 12, y = 166 - rnd(i, 9) * (i % 3 ? 40 : 66), r = 8 + rnd(i, 10) * 7;
    light += wrap((X) => leaf(X, y + 4, -70, r * 2) + leaf(X, y + 4, 70, r * 2) + flower(X, y, r, rnd(i, 11) * 70), x);
  }
  return svg(390, 170, u, dark + mid + light);
}

/** the full moon with its halo; the disc is 300 of the 390 */
export function moon(u) {
  const c = 195, R = 150;
  let marks = "";
  for (let i = 0; i < 26; i++) {
    const a = rnd(i, 20) * Math.PI * 2, d = Math.sqrt(rnd(i, 21)) * 135;
    marks += `<circle cx="${n(c + Math.cos(a) * d)}" cy="${n(c + Math.sin(a) * d)}" r="${n(6 + rnd(i, 22) ** 2 * 34)}" fill="#a9c0c2" opacity="${n(0.1 + rnd(i, 23) * 0.14)}" filter="url(#soft)"/>`;
  }
  return svg(390, 390, u, `<defs>
      <radialGradient id="halo"><stop offset=".74" stop-color="#d9efe9" stop-opacity=".42"/><stop offset=".84" stop-color="#bfe0dc" stop-opacity=".14"/><stop offset="1" stop-color="#bfe0dc" stop-opacity="0"/></radialGradient>
      <radialGradient id="disc" cx=".42" cy=".38" r=".66"><stop offset="0" stop-color="#fffef4"/><stop offset=".65" stop-color="#f1f3e4"/><stop offset="1" stop-color="#cfdcd2"/></radialGradient>
      <filter id="soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter>
      <clipPath id="in"><circle cx="${c}" cy="${c}" r="${R}"/></clipPath>
    </defs>
    <circle cx="${c}" cy="${c}" r="195" fill="url(#halo)"/>
    <circle cx="${c}" cy="${c}" r="${R}" fill="url(#disc)"/>
    <g clip-path="url(#in)">${marks}</g>
    <circle cx="${c}" cy="${c}" r="${R - 9}" fill="none" stroke="#c9b579" stroke-width="1" opacity=".75"/>
    <circle cx="${c}" cy="${c}" r="${R - 13}" fill="none" stroke="#c9b579" stroke-width=".7" stroke-dasharray="1 5" stroke-linecap="round"/>`);
}

/** night sky: deep blue-green with small stars, repeats both ways */
export function sky(u) {
  let b = `<rect width="390" height="390" fill="#0c2b31"/>`;
  for (let i = 0; i < 150; i++) {
    const x = 3 + rnd(i, 30) * 384, y = 3 + rnd(i, 31) * 384, r = 0.35 + rnd(i, 32) ** 5 * 1.3;
    b += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${i % 9 ? "#cfe6e4" : "#f0dfa8"}" opacity="${n(0.12 + rnd(i, 33) * 0.4)}"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const x = 20 + rnd(i, 34) * 350, y = 20 + rnd(i, 35) * 350;
    b += `<path d="M${n(x)} ${n(y - 4)}Q${n(x)} ${n(y)} ${n(x + 4)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + 4)}Q${n(x)} ${n(y)} ${n(x - 4)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - 4)}Z" fill="#e9f2ee" opacity=".5"/>`;
  }
  return svg(390, 390, u, b);
}

/** moonlit ivory with the faint shapes of fallen blossoms, repeats both ways */
export function pearl(u) {
  let b = `<rect width="390" height="390" fill="#eef1e8"/>`;
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const x = i * 97.5 + (j % 2) * 48 + 20 + rnd(i, j) * 14, y = j * 97.5 + 40 + rnd(j, i) * 14, r = 9 + rnd(i + j, 4) * 4;
      let f = "";
      for (let k = 0; k < 6; k++) f += `<g transform="rotate(${n(k * 60 + rnd(i, j) * 60)})"><path d="M0 0C${n(r * 0.42)} ${n(-r * 0.25)} ${n(r * 0.4)} ${n(-r * 0.92)} 0 ${n(-r)}C${n(-r * 0.4)} ${n(-r * 0.92)} ${n(-r * 0.42)} ${n(-r * 0.25)} 0 0Z"/></g>`;
      b += `<g transform="translate(${n(x)} ${n(y)})" fill="#dde6da" opacity=".85">${f}</g>`;
    }
  return svg(390, 390, u, b);
}

/** a ring of jasmine; a round photograph of radius 112 sits inside */
export function wreath(u) {
  const c = 150, R = 123;
  let b = `<circle cx="${c}" cy="${c}" r="${R - 8}" fill="none" stroke="#c9b579" stroke-width="3"/><circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#3d6f56" stroke-width="2"/>`;
  const at = (i, count, r = R) => [c + Math.sin((i / count) * Math.PI * 2) * r, c - Math.cos((i / count) * Math.PI * 2) * r, (i / count) * 360];
  for (let i = 0; i < 26; i++) {
    const [x, y, a] = at(i, 26);
    b += leaf(x, y, a + 62, 25) + leaf(x, y, a + 122, 18);
  }
  for (let i = 0; i < 84; i++) {
    const [x, y, a] = at(i, 84, R + (i % 2 ? 4 : -3));
    b += bud(x, y, a + 90 + (i % 2 ? -38 : 34), 12 + rnd(i, 40) * 3);
  }
  for (let i = 0; i < 9; i++) {
    const [x, y] = at(i + 0.5, 9);
    b += flower(x, y, i === 4 ? 17 : 11 + rnd(i, 41) * 3, rnd(i, 42) * 70);
  }
  return svg(300, 300, u, b);
}

/** a short sprig with one open blossom in the middle, between parts */
export function sprig(u) {
  let b = thread("M14 20Q60 8 100 18Q140 28 186 16", 1);
  for (const [x, y, a] of [[52, 15, -70], [148, 22, 110], [76, 14, 60], [124, 22, -120]]) b += leaf(x, y, a, 17);
  for (const [x, y, a] of [[14, 20, -100], [30, 17, -40], [170, 19, 40], [186, 16, 80], [38, 16, -140], [162, 20, 140]]) b += bud(x, y, a, 11);
  b += flower(100, 18, 14, 0) + flower(78, 17, 7, 20) + flower(122, 19, 7, 40);
  return svg(200, 36, u, b);
}

/** one large blossom with two leaves, the crest of a card */
export function bloom(u) {
  return svg(96, 72, u, leaf(48, 40, -96, 42) + leaf(48, 40, 96, 42) + leaf(48, 40, -130, 30) + leaf(48, 40, 130, 30) + bud(48, 34, -52, 26) + bud(48, 34, 52, 26) + flower(48, 38, 26, 0, 8) + flower(48, 38, 15, 25, 6));
}
