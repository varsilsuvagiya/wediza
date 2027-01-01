// Draws the art of the baby card "Madhumalti": an elephant and her calf in cut-cloth applique (katab) under a flowering creeper.
//   node scripts/render/babycard/bs-madhumalti.mjs [scale=1]
// Every cloth piece is a path; the page adds its turned edge, shadow and hand stitches, then a woven thread texture over all.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";

const scale = Number(process.argv[2] ?? 1);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const out = [];
/** One piece of cloth: fill, thread colour, lift (shadow), whip or running stitch. */
const piece = (d, fill, thread = "#fff", { lift = 1, run = 13, whip = true, seam = "" } = {}) =>
  out.push(`<g class="piece" data-thread="${thread}" data-run="${run}" data-whip="${whip ? 1 : ""}" data-lift="${lift}"><path d="${d}" fill="${fill}"/></g>${seam}`);
const sewn = (d, color, width = 3.4, dash = "13 8") => `<path d="${d}" fill="none" stroke="#2a1740" stroke-opacity=".3" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" transform="translate(1.4 2)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;

// --- elephant, facing left; warp() turns the grown body into a calf (bigger head, shorter legs)
const body = "M940 1520C900 1420 790 1388 690 1408C650 1414 615 1402 585 1380C540 1340 450 1342 408 1400C375 1445 374 1500 366 1560C356 1640 336 1716 290 1752C264 1770 238 1764 226 1738C216 1724 194 1732 194 1754C198 1812 262 1838 318 1812C384 1780 418 1724 436 1662C450 1684 474 1694 500 1692C512 1720 522 1750 522 1790L518 1918Q518 1944 544 1944L628 1944Q654 1944 654 1918L658 1806C700 1820 752 1820 800 1806L806 1918Q806 1944 832 1944L914 1944Q940 1944 940 1918C942 1820 976 1700 968 1620C965 1580 955 1550 940 1520Z";
const back = "M650 1780L742 1780L748 1900Q748 1926 722 1926L676 1926Q652 1926 652 1900ZM800 1760L880 1760L872 1926L800 1926Q770 1926 772 1900Z";
const ear = "M552 1446C620 1386 738 1420 746 1526C750 1612 704 1702 636 1716C592 1720 580 1660 560 1610C542 1560 528 1484 552 1446Z";
const earIn = "M578 1476C630 1438 704 1462 708 1532C710 1594 676 1654 638 1664C612 1664 604 1620 592 1584C580 1546 564 1500 578 1476Z";
const jhool = "M690 1409C790 1388 880 1412 926 1490C936 1560 934 1620 926 1672C860 1706 760 1706 690 1676Z";
const map = (d, f) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => f(+x, +y).map((v) => v.toFixed(1)).join(" "));
const mum = (x, y) => [x + 52, y - 4];
const calf = (x, y) => {
  let k = Math.max(0, Math.min(1, (640 - x) / 110)); k = k * k * (3 - 2 * k);
  let X = x, Y = y;
  if (y < 1835) { X = 585 + (x - 585) * (1 + 0.26 * k); Y = 1600 + (y - 1600) * (1 + 0.22 * k) + 34 * k; }
  return [545 - 0.47 * X, 1944 - 0.47 * (1944 - Y)];
};

// --- creeper
const vine = "M34 1925C36 1810 92 1710 64 1610C-10 1380 150 1160 84 900C36 690 46 400 168 246C286 100 520 168 700 110C860 62 960 100 1100 40";
const leaf = (x, y, a, L, fill) => {
  const w = L * 0.3, c = Math.cos(a), s = Math.sin(a), t = (u, v) => `${(x + u * c - v * s).toFixed(1)} ${(y + u * s + v * c).toFixed(1)}`;
  piece(`M${t(0, 0)}C${t(L * 0.2, -w)} ${t(L * 0.66, -w * 1.1)} ${t(L, 0)}C${t(L * 0.66, w * 0.9)} ${t(L * 0.2, w)} ${t(0, 0)}Z`, fill, "#eaf6ee", { run: 0, seam: sewn(`M${t(6, 0)}Q${t(L * 0.5, w * 0.12)} ${t(L * 0.86, 0)}`, "#e6f4ea", 2.8, "9 6") });
};
const flower = (x, y, r, fill, a0, mid = "#f3c75a") => {
  let d = "";
  for (let i = 0; i <= 120; i++) { const t = (i / 120) * Math.PI * 2, p = Math.abs(Math.cos(2.5 * t)); const q = r * (0.34 + 0.68 * p ** 0.5 - 0.06 * p ** 30); d += `${i ? "L" : "M"}${(x + q * Math.cos(t + a0)).toFixed(1)} ${(y + q * Math.sin(t + a0) * 0.94).toFixed(1)}`; }
  let rays = ""; for (let i = 0; i < 5; i++) { const t = a0 + (i * Math.PI * 2) / 5; rays += sewn(`M${x + r * 0.2 * Math.cos(t)} ${y + r * 0.2 * Math.sin(t)}L${x + r * 0.62 * Math.cos(t)} ${y + r * 0.6 * Math.sin(t)}`, "#fff3f8", 2.6, "7 5"); }
  piece(`${d}Z`, fill, "#fff3f8", { run: 0, whip: false, seam: `${rays}<circle cx="${x}" cy="${y}" r="${r * 0.15}" fill="#a8762a"/><circle cx="${x - 1}" cy="${y - 1.5}" r="${r * 0.13}" fill="${mid}"/>` });
};
const pinks = ["url(#rose)", "url(#blush)", "url(#deep)", "url(#white)"];
const cluster = (x, y, list) => {
  for (const [dx, dy] of list) out.push(`<path d="M${x} ${y}Q${x + dx * 0.25} ${y + dy * 0.7} ${x + dx} ${y + dy}" fill="none" stroke="#2a1740" stroke-opacity=".22" stroke-width="7" transform="translate(2 4)"/><path d="M${x} ${y}Q${x + dx * 0.25} ${y + dy * 0.7} ${x + dx} ${y + dy}" fill="none" stroke="#b9607f" stroke-width="5.5"/><path d="M${x} ${y}Q${x + dx * 0.25} ${y + dy * 0.7} ${x + dx} ${y + dy}" fill="none" stroke="#e59ab5" stroke-width="2.4" stroke-dasharray="6 5"/>`);
  list.forEach(([dx, dy, r, c], i) => flower(x + dx, y + dy, r, pinks[c ?? i % 4], rnd() * 2));
};

// ground hill and border
piece("M-40 1915C180 1880 420 1936 640 1908C820 1886 960 1900 1120 1880L1120 2080L-40 2080Z", "url(#hill)", "#eef7f2");
piece("M-40 2030L1120 2030L1120 2200L-40 2200Z", "url(#cream)", "#7c5ba6");
for (let i = 0; i < 12; i++) { const x = i * 92 - 12; piece(`M${x + 4} 2148L${x + 46} 2062L${x + 88} 2148Z`, ["url(#rose)", "url(#mum)", "url(#teal)"][i % 3], "#fff", { run: 11 }); }

out.push(`<path d="${vine}" fill="none" stroke="#2a1740" stroke-opacity=".28" stroke-width="17" transform="translate(4 7)" filter="url(#soft)"/><path d="${vine}" fill="none" stroke="#3f7d6e" stroke-width="15" stroke-linecap="round"/><path d="${vine}" fill="none" stroke="#7fb9a6" stroke-width="7" stroke-dasharray="11 7" stroke-linecap="round"/>`);
const L = [[76, 1490, 0.5, 112], [44, 1370, 3.5, 90], [96, 1246, -0.5, 118], [110, 1090, 0.45, 112], [88, 930, 3.6, 96], [66, 770, -0.3, 118], [58, 610, 0.55, 104], [70, 470, 3.4, 88], [110, 340, -0.1, 116], [176, 240, -1.9, 116], [262, 168, 1.1, 104], [360, 146, -1.2, 104], [500, 148, 0.9, 100], [600, 136, -1.0, 108], [770, 92, 0.85, 104], [870, 82, -0.9, 96], [1000, 78, 1.2, 100]];
L.forEach(([x, y, a, l], i) => leaf(x, y, a, l, i % 3 === 1 ? "url(#green)" : "url(#teal)"));
cluster(420, 150, [[-64, 92, 40, 1], [66, 104, 42, 0], [-4, 176, 46, 2], [-88, 190, 34, 3]]);
cluster(690, 112, [[-50, 104, 40, 3], [52, 84, 38, 2], [14, 178, 44, 0]]);
cluster(940, 90, [[-70, 96, 40, 0], [-4, 168, 48, 1], [72, 108, 44, 2], [44, 242, 36, 3]]);
cluster(62, 690, [[88, 70, 42, 2], [20, 130, 44, 0], [104, 170, 34, 3]]);
cluster(110, 1130, [[-44, 92, 40, 1], [64, 104, 44, 0], [10, 176, 36, 2]]);

const animal = (f, cloth, far, earCloth, inCloth, thread) => {
  piece(map(back, f), far, thread, { lift: 0.6 });
  const tail = map("M958 1580C1000 1620 1004 1680 990 1740", f);
  out.push(`<path d="${tail}" fill="none" stroke="#3e2a55" stroke-width="11" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="#c9b4e2" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/>`);
  const [tx, ty] = f(990, 1745); for (let i = -3; i <= 3; i++) out.push(`<path d="M${tx} ${ty - 4}q${i * 3} 18 ${i * 5} ${36 - Math.abs(i) * 3}" fill="none" stroke="${i % 2 ? "#c0578a" : "#8e3b66"}" stroke-width="4.4" stroke-linecap="round"/>`);
  piece(map(body, f), cloth, thread);
  return () => { piece(map(ear, f), earCloth, "#fff", {}); piece(map(earIn, f), inCloth, "#c0578a", { lift: 0.4, run: 0 }); };
};
const mirror = (x, y, r) => `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="${r + 5}" fill="#2a1740" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r + 4.5}" fill="#f6d68a"/><circle cx="${x}" cy="${y}" r="${r + 3}" fill="none" stroke="#b98432" stroke-width="3" stroke-dasharray="3 2.6"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#glass)"/>`;
const face = (f, k) => {
  const P = (d) => map(d, f);
  out.push(sewn(P("M428 1534Q452 1562 482 1540"), "#fff", 5.5 * k + 1, "none"), sewn(P("M432 1540L422 1554M452 1552L449 1568M472 1548L478 1562"), "#fff", 3.6 * k + 0.6, "none"));
  for (const d of ["M362 1600Q392 1612 420 1606", "M352 1650Q380 1664 410 1660", "M332 1704Q358 1722 384 1722", "M298 1752Q314 1774 334 1786"]) out.push(sewn(P(d), "#d9c6ee", 3, "7 5"));
  for (const x of [530, 818]) for (let i = 0; i < 3; i++) out.push(sewn(P(`M${x + 12 + i * 36} 1940Q${x + 26 + i * 36} 1912 ${x + 40 + i * 36} 1940`), "#f6e6f4", 3.2, "none"));
};
const mumEar = animal(mum, "url(#mum)", "#5d4184", "url(#rose)", "url(#blush)", "#f3e9ff");
piece(map(jhool, mum), "url(#teal)", "#fff", { lift: 0.7 });
piece(map("M690 1610C770 1644 860 1640 930 1606C932 1630 930 1652 926 1672C860 1706 760 1706 690 1676Z", mum), "url(#sun)", "#a8456f", { lift: 0.4, run: 0 });
for (const [x, y] of [[775, 1482], [858, 1478], [812, 1556], [892, 1552], [730, 1660], [776, 1674], [822, 1678], [868, 1672], [908, 1660]]) { const [a, b] = mum(x, y); out.push(mirror(a, b, y > 1600 ? 9 : 15)); }
for (let i = 0; i < 9; i++) { const [x, y] = mum(704 + i * 27, 1690 + 12 * Math.sin((i / 8) * Math.PI)); for (let j = -1; j < 2; j++) out.push(`<path d="M${x} ${y}q${j * 2} 14 ${j * 4} 26" stroke="${i % 2 ? "#c0578a" : "#f3c75a"}" stroke-width="4" fill="none" stroke-linecap="round"/>`); }
piece(map("M440 1664C424 1700 396 1716 372 1716C394 1740 440 1738 466 1690Z", mum), "url(#white)", "#b9a1d4", { lift: 0.5, run: 0 }); // tusk
face(mum, 1); mumEar();
piece(map("M418 1392C450 1340 540 1338 586 1381C574 1420 556 1436 540 1446C500 1420 452 1412 418 1392Z", mum), "url(#sun)", "#a8456f", { lift: 0.4, run: 0 }); // cap on the brow
{ const [a, b] = mum(506, 1390); out.push(mirror(a, b, 13)); }
for (const x of [520, 808]) { const [a, b] = mum(x, 1868); piece(`M${a} ${b}L${a + 132} ${b}L${a + 131} ${b + 26}L${a + 1} ${b + 26}Z`, "url(#sun)", "#a8456f", { lift: 0.3, run: 0 }); }
// the calf is sewn on last, over the tip of its mother's trunk
const calfEar = animal(calf, "url(#calf)", "#8a71b0", "url(#rose)", "url(#white)", "#fbf4ff");
face(calf, 0.5); calfEar();
{ const d = map("M700 1409C770 1396 838 1410 880 1446L874 1606C820 1628 756 1626 704 1606Z", calf); piece(d, "url(#sun)", "#a8456f", { lift: 0.5, run: 9 }); const [x, y] = calf(790, 1510); out.push(mirror(x, y, 11)); }
for (const [x, y, r, c] of [[1046, 1990, 26, 1], [30, 1988, 24, 0]]) flower(x, y, r, pinks[c], rnd());

const dots = (id, bg, fg, n, extra = "") => `<pattern id="${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse" patternTransform="rotate(${id.length * 13})"><rect width="${n}" height="${n}" fill="${bg}"/>${extra || `<circle cx="${n / 2}" cy="${n / 2}" r="${n * 0.1}" fill="${fg}"/><circle cx="0" cy="0" r="${n * 0.07}" fill="${fg}"/><circle cx="${n}" cy="${n}" r="${n * 0.07}" fill="${fg}"/><circle cx="${n}" cy="0" r="${n * 0.07}" fill="${fg}"/><circle cx="0" cy="${n}" r="${n * 0.07}" fill="${fg}"/>`}</pattern>`;
const buti = (n, c) => `<g fill="${c}" transform="translate(${n / 2} ${n / 2})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-n * 0.15}" rx="${n * 0.065}" ry="${n * 0.11}" transform="rotate(${a})"/>`).join("")}</g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 2160" width="1080" height="2160"><defs>
${dots("mum", "#7c5ba6", "#b79ad6", 34)}${dots("calf", "#a68bcb", "#e6d8f5", 22)}${dots("rose", "#c0578a", "#f0b4ce", 26)}${dots("deep", "#9c3566", "#e08bb0", 20)}
${dots("blush", "#eeb3cb", "", 30, buti(30, "#cf6a98"))}${dots("teal", "#5b9f94", "", 34, buti(34, "#a9d8ce"))}${dots("green", "#7fb58a", "#c9e6c4", 20)}${dots("white", "#fbf3f8", "", 32, buti(32, "#e7a8c4"))}
${dots("sun", "#f0be5a", "", 16, `<path d="M0 8H16" stroke="#d99434" stroke-width="3"/>`)}${dots("hill", "#8fc3b4", "", 44, buti(44, "#a2d0c3"))}${dots("cream", "#faf3ea", "#e9d8e6", 30)}
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#b9cbdc"/><stop offset=".55" stop-color="#eef4fa"/><stop offset="1" stop-color="#8fa4b8"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="lift1" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="2" flood-color="#2a1740" flood-opacity=".45"/><feDropShadow dx="6" dy="11" stdDeviation="10" flood-color="#2a1740" flood-opacity=".26"/></filter>
<filter id="lift0" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-color="#2a1740" flood-opacity=".42"/></filter>
</defs><rect width="1080" height="2160" fill="#f3e9f9"/>${out.join("")}</svg>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 2160 }, deviceScaleFactor: scale });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
  await page.evaluate(() => {
    const NS = "http://www.w3.org/2000/svg"; let n = 0;
    const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
    for (const g of document.querySelectorAll(".piece")) {
      const path = g.firstChild, d = path.getAttribute("d"), id = `c${n++}`, L = path.getTotalLength(), { thread, run, whip, lift } = g.dataset;
      path.setAttribute("filter", +lift >= 0.7 ? "url(#lift1)" : "url(#lift0)");
      const clip = el("clipPath", { id }); clip.append(el("path", { d })); g.append(clip);
      const edge = el("g", { "clip-path": `url(#${id})` }); // the turned hem: a raised lip, lit from the upper left
      edge.append(el("path", { d, fill: "none", stroke: "#2a1740", "stroke-opacity": ".2", "stroke-width": "9", transform: "translate(-2.5 -3.5)" }), el("path", { d, fill: "none", stroke: "#fff", "stroke-opacity": ".4", "stroke-width": "6", transform: "translate(2 2.6)" }));
      g.append(edge);
      let a = "", dark = "";
      const at = (s) => { const p = path.getPointAtLength(((s % L) + L) % L), q = path.getPointAtLength((s + 1.5) % L); const l = Math.hypot(q.x - p.x, q.y - p.y) || 1; return [p.x, p.y, (q.x - p.x) / l, (q.y - p.y) / l]; };
      const inside = (x, y) => path.isPointInFill(new DOMPoint(x, y));
      const [x0, y0, ux, uy] = at(L * 0.1); const side = inside(x0 - uy * 4, y0 + ux * 4) ? 1 : -1;
      const wob = () => (Math.random() - 0.5) * 1.6;
      if (whip) for (let s = 0; s < L; s += 15 + wob()) { const [x, y, tx, ty] = at(s); const nx = -ty * side, ny = tx * side; const l = `M${x - nx * 2} ${y - ny * 2}L${x + nx * 7 + tx * 2.4} ${y + ny * 7 + ty * 2.4}`; a += l; }
      if (+run) for (let s = 0; s < L; s += 21 + wob()) { const r = +run + 5; const [x, y, tx, ty] = at(s), [X, Y, TX, TY] = at(s + 11); const p = [x - ty * side * r, y + tx * side * r], q = [X - TY * side * r, Y + TX * side * r]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 19 && inside(...p) && inside(...q)) { a += `M${p}L${q}`; dark += `M${p}L${q}`; } }
      g.append(el("path", { d: dark, stroke: "#2a1740", "stroke-opacity": ".28", "stroke-width": "6", fill: "none", "stroke-linecap": "round", transform: "translate(1 2)" }), el("path", { d: a, stroke: thread, "stroke-width": "2.8", fill: "none", "stroke-linecap": "round", "stroke-opacity": ".92" }));
    }
  });
  const shot = await page.screenshot({ type: "png" });
  const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, k = 1080 / W;
  // thread texture: a plain weave with uneven yarns, and slow folds in the ground cloth
  const yarn = (len) => { const a = new Float32Array(len); for (let i = 0; i < len; i++) a[i] = rnd(); return a; };
  const warp = yarn(1100), weft = yarn(2200), slub = yarn(9000);
  const g = Array.from({ length: 24 * 44 }, rnd);
  const low = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = (t) => t * t * (3 - 2 * t), fx = s(x - i), fy = s(y - j), G = (a, b) => g[((b % 44) * 24 + (a % 24)) % g.length]; return (G(i, j) * (1 - fx) + G(i + 1, j) * fx) * (1 - fy) + (G(i, j + 1) * (1 - fx) + G(i + 1, j + 1) * fx) * fy; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x * k, Y = y * k, a = Math.floor(X / 4), b = Math.floor(Y / 4), over = (a + b) & 1, u = X / 4 - a, v = Y / 4 - b;
    const round = over ? 1 - 2.6 * (u - 0.5) ** 2 : 1 - 2.6 * (v - 0.5) ** 2;
    const tone = over ? warp[a] * 0.6 + slub[(a * 37 + (b >> 3)) % 9000] * 0.4 : weft[b] * 0.6 + slub[(b * 53 + (a >> 3) + 4000) % 9000] * 0.4;
    const fold = low(X / 150 + Y / 420, Y / 260) - low(X / 150 + Y / 420 + 0.12, Y / 260 + 0.1);
    const m = (0.87 + 0.13 * round) * (0.95 + 0.085 * tone) * (1 + 0.16 * fold) * 1.045, i = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, data[i + c] * m);
  }
  const dir = scale < 1 ? "test-results/babycard/art" : "public/templates/babycard/bs-madhumalti";
  mkdirSync(dir, { recursive: true });
  const r = await sharp(data, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 78, smartSubsample: true }).toFile(`${dir}/${scale < 1 ? "bs-madhumalti" : "scene"}.webp`);
  console.log(`${dir}: ${W}x${H}, ${Math.round(r.size / 1024)} KB`);
} finally { await browser.close(); }
