// The pictures of the Varghodo design: a night-blue sky, festive gates and the groom's procession in flat paper-cut.
// All shapes and light are calculated here.
import { hex, mix, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const NIGHT = "#121a44", CREAM = "#fbeed4", IVORY = "#f8f1e2", RED = "#c0301f", DEEPRED = "#8d1a16", ROSE = "#dd4f7c", SAFFRON = "#ee8a1c", YELLOW = "#f7bd1e", TEAL = "#157f7a", GREEN = "#2f7a3c", SKIN = "#c98a5b", HAIR = "#23150f";
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
/** one piece of cut paper: a flat colour with a soft shadow below */
const cut = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 1.6, depth: 0.35, lift: 1.2, gloss: 0, ...o });
const line = (R, d, o = {}) => gold(R, d, { bevel: 1, lift: 0.5, ...o });

function marigold(R, x, y, r, col = YELLOW) {
  for (let i = 0; i < 10; i++) cut(R, petal(x, y, i * 36, r, r * 0.34), col, { bevel: r * 0.3, depth: 0.8 });
  cut(R, circle(x, y, r * 0.5), col === YELLOW ? SAFFRON : YELLOW, { bevel: r * 0.4, depth: 0.8 });
}
function star(R, x, y, r, col) {
  cut(R, `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, col, { ...flat });
}

/** the night sky with small stars, repeats both ways */
export function night(u) {
  const R = sheet(390, 390, u);
  cut(R, rect(-2, -2, 394, 394), NIGHT, flat);
  for (let i = 0; i < 90; i++) {
    const x = 8 + hash(i, 1, 71) * 374, y = 8 + hash(i, 2, 71) * 374, t = hash(i, 3, 71);
    if (t > 0.86) star(R, x, y, 4 + t * 2, "#e8c26a");
    else cut(R, circle(x, y, 0.6 + t * 0.9), t > 0.5 ? "#8f86c4" : "#5a5a9c", flat);
  }
  return out(R);
}

/** vermilion-maroon cloth with tie-dyed dots, repeats both ways */
export function cloth(u) {
  const R = sheet(240, 240, u);
  cut(R, rect(-2, -2, 244, 244), "#6e1420", flat);
  for (let j = 0; j <= 8; j++)
    for (let i = 0; i <= 8; i++) {
      const x = i * 30 + (j % 2) * 15, y = j * 30;
      for (const dx of [0, -240]) {
        for (const a of [0, 90, 180, 270]) cut(R, circle(x + dx + Math.cos((a * PI) / 180) * 3.4, y + Math.sin((a * PI) / 180) * 3.4, 1.1), "#96323a", flat);
        cut(R, circle(x + dx, y, 0.9), "#a8484a", flat);
      }
    }
  return out(R);
}

/** one leaf of the closed gate; its inner edge is the right one */
export function leaf(u) {
  const R = sheet(180, 600, u);
  cut(R, rect(0, 0, 180, 600), (a) => mix(mix(hex("#a3241c"), hex("#8a1a17"), Math.abs(Math.sin((a * PI) / 30))), hex("#5d0f10"), clamp((a - 162) / 18)), flat);
  gold(R, rect(0, 0, 8, 600), { lift: 1.5 });
  gold(R, rect(172, 0, 5, 600), { lift: 1.5 });
  for (const [y0, y1] of [[46, 252], [306, 560]]) {
    gold(R, doorway(22, 160, y0 + 62, y0, y1, 4, 0.34) + doorwayHole(28, 154, y0 + 64, y0 + 9, y1 - 6, 4, 0.34), { bevel: 3, lift: 2 });
    cut(R, doorway(28, 154, y0 + 64, y0 + 9, y1 - 6, 4, 0.34), "#7c1516", { bevel: 6, depth: 0.6 });
    const cy = (y0 + y1) / 2 + 24;
    for (let i = 0; i < 12; i++) cut(R, petal(91, cy, i * 30, 42, 8), i % 2 ? SAFFRON : ROSE, { bevel: 4, depth: 0.6 });
    gold(R, circle(91, cy, 17), { bevel: 8, lift: 3 });
    cut(R, circle(91, cy, 9), DEEPRED, { bevel: 5, depth: 0.8 });
  }
  for (let y = 24; y < 600; y += 36) bead(R, 14.5, y, 4.4);
  for (let x = 30; x < 170; x += 26) for (const y of [22, 280, 584]) bead(R, x, y, 4.4);
  gold(R, circle(158, 280, 15), { bevel: 8, lift: 4 });
  cut(R, circle(158, 280, 7), DEEPRED, { bevel: 4 });
  return out(R, true);
}

/** the gateway over the first screen: a band, scallops and hanging marigolds */
export function arch(u) {
  const R = sheet(390, 130, u);
  cut(R, "M0 0H390V104C372 104 368 62 340 56C316 50 296 58 276 44C256 30 236 40 218 30C206 24 198 20 195 14C192 20 184 24 172 30C154 40 134 30 114 44C94 58 74 50 50 56C22 62 18 104 0 104Z", DEEPRED, { bevel: 3, depth: 0.6, lift: 3 });
  gold(R, rect(0, 4, 390, 3), { lift: 1 });
  line(R, "M0 100C18 100 22 58 50 52C74 46 94 54 114 40C134 26 154 36 172 26C184 20 192 16 195 10C198 16 206 20 218 26C236 36 256 26 276 40C296 54 316 46 340 52C368 58 372 100 390 100L390 104C372 104 368 62 340 56C316 50 296 58 276 44C256 30 236 40 218 30C206 24 198 20 195 14C192 20 184 24 172 30C154 40 134 30 114 44C94 58 74 50 50 56C22 62 18 104 0 104Z");
  for (let x = 13; x < 390; x += 26) marigold(R, x, 7, 8, x % 52 === 13 ? YELLOW : SAFFRON);
  for (const [x, y] of [[50, 58], [114, 46], [172, 32], [218, 32], [276, 46], [340, 58]]) {
    line(R, rect(x - 0.6, y, 1.2, 14));
    marigold(R, x, y + 17, 6, ROSE);
    bead(R, x, y + 27, 2.6);
  }
  marigold(R, 195, 18, 11);
  return out(R, true);
}

/** a garland of marigolds and mango leaves, repeats every 390 */
export function toran(u) {
  const R = sheet(390, 40, u);
  for (let x = 0; x <= 390; x += 39) {
    for (const dx of [-390, 0, 390]) {
      const X = x + dx;
      cut(R, `M${X} 6Q${X + 19.5} 30 ${X + 39} 6L${X + 39} 9Q${X + 19.5} 34 ${X} 9Z`, GREEN);
      cut(R, petal(X, 8, 180, 26, 4.6), GREEN, { bevel: 2 });
      for (const [px, py] of [[9.75, 16], [19.5, 19], [29.25, 16]]) marigold(R, X + px, py, 6.2, px === 19.5 ? SAFFRON : YELLOW);
      marigold(R, X, 9, 8, ROSE);
    }
  }
  return out(R, true);
}

/** a hanging lantern */
export function lantern(u) {
  const R = sheet(60, 150, u);
  line(R, rect(29, 0, 2, 62));
  gold(R, "M30 56L46 72H14Z", { bevel: 3, lift: 2 });
  cut(R, "M17 72H43L48 100C46 112 38 118 30 118C22 118 14 112 12 100Z", (a, b) => mix(hex("#fff0b0"), hex("#f09a22"), clamp(Math.hypot(a - 30, b - 94) / 24)), { bevel: 4 });
  for (const x of [21, 30, 39]) line(R, rect(x - 0.7, 72, 1.4, 44));
  gold(R, rect(12, 70, 36, 5));
  gold(R, "M18 116H42L36 126H24Z", { bevel: 3 });
  for (const [x, l] of [[24, 14], [30, 20], [36, 14]]) { line(R, rect(x - 0.4, 126, 0.8, l)); cut(R, petal(x, 126 + l - 2, 180, 8, 2.4), ROSE); }
  return out(R, true);
}

export function petalPiece(u) {
  const R = sheet(20, 26, u);
  cut(R, "M10 25C2 18 0 9 4 4C7 1 9 3 10 6C11 3 13 1 16 4C20 9 18 18 10 25Z", (a, b) => mix(hex("#f7789c"), hex("#b92a5a"), clamp(b / 26)), { bevel: 4, depth: 0.5 });
  return out(R, true);
}

/** a head in profile looking right, neck at (x, y) */
function head(R, x, y, s = 1) {
  cut(R, `M${x - 4 * s} ${y + 2 * s}V${y - 6 * s}H${x + 3 * s}V${y + 2 * s}Z`, SKIN);
  cut(R, circle(x, y - 13 * s, 9 * s), SKIN);
  cut(R, `M${x + 8 * s} ${y - 15 * s}L${x + 12 * s} ${y - 10.5 * s}L${x + 7.5 * s} ${y - 9 * s}Z`, SKIN, { lift: 0 });
  cut(R, `M${x - 9 * s} ${y - 14 * s}C${x - 11 * s} ${y - 2 * s} ${x - 4 * s} ${y - 2 * s} ${x - 1 * s} ${y - 9 * s}C${x - 3 * s} ${y - 16 * s} ${x + 2 * s} ${y - 18 * s} ${x + 8 * s} ${y - 17 * s}C${x + 4 * s} ${y - 26 * s} ${x - 9 * s} ${y - 25 * s} ${x - 9 * s} ${y - 14 * s}Z`, HAIR);
  cut(R, circle(x + 4.5 * s, y - 13.5 * s, 1.1 * s), HAIR, flat);
}
/** a turban with its flying end */
function turban(R, x, y, col, s = 1) {
  cut(R, `M${x - 9 * s} ${y - 18 * s}C${x - 22 * s} ${y - 12 * s} ${x - 24 * s} ${y + 2 * s} ${x - 20 * s} ${y + 10 * s}L${x - 14 * s} ${y + 7 * s}C${x - 16 * s} ${y - 2 * s} ${x - 12 * s} ${y - 10 * s} ${x - 6 * s} ${y - 14 * s}Z`, col);
  cut(R, `M${x - 11 * s} ${y - 17 * s}C${x - 14 * s} ${y - 32 * s} ${x + 10 * s} ${y - 36 * s} ${x + 11 * s} ${y - 19 * s}C${x + 3 * s} ${y - 23 * s} ${x - 4 * s} ${y - 20 * s} ${x - 11 * s} ${y - 17 * s}Z`, col, { bevel: 4, depth: 0.7 });
  line(R, `M${x - 11 * s} ${y - 17 * s}C${x - 4 * s} ${y - 21 * s} ${x + 3 * s} ${y - 24 * s} ${x + 11 * s} ${y - 19 * s}L${x + 11 * s} ${y - 17 * s}C${x + 3 * s} ${y - 21.5 * s} ${x - 4 * s} ${y - 18 * s} ${x - 11 * s} ${y - 15 * s}Z`);
  bead(R, x + 5 * s, y - 25 * s, 2.6 * s);
}

/** the decorated mare with the groom under his umbrella; she walks to the right, feet on y = 292 */
export function ghodi(u) {
  const R = sheet(260, 300, u);
  const shade = "#d9cbb0";
  // the two legs on the far side
  cut(R, "M76 214C70 240 56 250 52 262L62 290H73L66 263C76 252 90 240 94 222Z", shade);
  cut(R, "M164 214C170 236 172 258 170 290H182C184 262 186 240 180 214Z", shade);
  // tail
  cut(R, "M66 178C36 172 22 196 24 224C25 244 16 256 8 262C30 266 46 250 46 228C46 208 52 196 70 196Z", "#efe4cc", { bevel: 5, depth: 0.6 });
  for (const d of ["M62 184C40 184 32 204 34 228", "M66 190C50 194 42 210 40 236"]) line(R, `${d}l1.6 0C${d.includes("40 184") ? "34 204 42 186 62 186" : "44 210 52 196 66 192"}Z`);
  // near legs: hind standing, fore lifted
  cut(R, "M66 200C60 232 76 246 80 260L76 290H89L94 260C92 244 92 230 104 216Z", IVORY);
  cut(R, "M172 204C182 222 204 232 214 244C214 254 204 262 198 270L207 276C216 268 228 256 228 244C222 228 200 214 192 196Z", IVORY);
  for (const [x, y, w] of [[50, 287, 27], [168, 287, 18], [73, 287, 20]]) cut(R, `M${x + 2} ${y}H${x + w - 3}L${x + w} ${y + 8}H${x}Z`, HAIR);
  cut(R, "M196 268L212 278L207 285L192 274Z", HAIR);
  // body, neck and head
  cut(R, "M62 182C66 160 94 158 120 164C142 168 156 164 166 148C176 128 188 106 206 100L204 82L214 96L222 80L224 100C232 108 240 126 250 142C254 150 248 160 240 158C232 156 224 144 216 138C210 144 202 154 198 168C206 196 194 222 170 224C148 226 138 214 112 216C84 222 60 210 62 182Z", IVORY, { bevel: 8, depth: 0.55, lift: 2 });
  cut(R, circle(220, 115, 2.8), HAIR, flat);
  cut(R, circle(243, 149, 2), "#8a6a50", flat);
  // mane
  for (const [x, y, a] of [[204, 100, 232], [196, 108, 236], [188, 118, 240], [181, 130, 244], [174, 142, 248], [166, 153, 250]]) cut(R, petal(x, y, a, 20, 5.4), SAFFRON, { bevel: 3 });
  // bridle and plume
  line(R, "M208 100L232 147L229 149L205 102Z");
  line(R, "M224 134L248 143L247 146L223 137Z");
  cut(R, "M208 92C200 70 214 56 226 58C216 66 216 80 216 92Z", ROSE, { bevel: 3 });
  cut(R, "M212 92C214 76 228 68 236 74C226 76 222 84 219 93Z", YELLOW, { bevel: 3 });
  bead(R, 213, 95, 4.4);
  cut(R, "M230 148C200 176 160 160 140 150L141 147C162 156 198 172 228 145Z", RED);
  // garland round the neck
  for (let i = 0; i <= 9; i++) { const t = i / 9; marigold(R, 170 + t * 34 + Math.sin(t * PI) * 10, 150 + t * 6 + Math.sin(t * PI) * 24, 6.4, i % 2 ? SAFFRON : YELLOW); }
  // saddle cloth
  cut(R, "M84 164C106 160 138 166 158 166L164 214C140 226 100 224 78 212Z", RED, { bevel: 4, lift: 2 });
  gold(R, "M88 170C108 167 136 172 153 172L157 206C138 216 104 215 85 205Z", { bevel: 1.5, lift: 1 });
  cut(R, "M92 174C110 171 134 176 149 176L152 202C136 210 106 210 90 200Z", DEEPRED);
  for (let i = 0; i < 3; i++) for (const a of [0, 90, 180, 270]) cut(R, petal(104 + i * 18, 191, a, 8, 2.8), i === 1 ? YELLOW : ROSE);
  for (let x = 82; x <= 162; x += 8) { const y = 214 + Math.sin(((x - 80) / 82) * PI) * 8; cut(R, petal(x, y, 180, 13, 3.2), x % 16 === 2 ? YELLOW : TEAL); bead(R, x, y, 2); }
  // umbrella pole, held behind the groom
  line(R, "M75 66H79L97 168H93Z", { bevel: 1.5 });
  // the groom
  cut(R, "M108 162C108 172 124 180 140 184L150 214L162 212L154 176C142 168 134 164 134 156Z", CREAM);
  cut(R, "M147 212L164 209L172 217L150 220Z", RED);
  cut(R, "M104 116C100 134 100 152 102 166C116 172 132 170 140 164C134 150 134 130 128 114C120 110 110 110 104 116Z", IVORY, { bevel: 6, depth: 0.6, lift: 2 });
  cut(R, "M106 118C112 134 122 150 138 160L134 166C118 158 108 140 102 126Z", RED);
  line(R, "M103 160C116 166 128 166 139 162L140 166C128 171 114 171 102 165Z");
  cut(R, "M118 122C124 136 138 144 156 146L156 155C136 155 120 148 112 134Z", IVORY);
  cut(R, circle(158, 150, 4.6), SKIN);
  for (let i = 0; i <= 8; i++) { const t = i / 8; marigold(R, 108 + t * 18 + Math.sin(t * PI) * 4, 114 + Math.sin(t * PI) * 26, 4, i % 2 ? ROSE : IVORY); }
  head(R, 118, 112, 1.1);
  turban(R, 118, 110, RED, 1.12);
  // the umbrella
  cut(R, "M22 72C30 34 58 20 77 20C96 20 124 34 132 72Z", RED, { bevel: 14, depth: 0.55, lift: 3 });
  for (const [x0, x1] of [[22, 44], [66, 88], [110, 132]]) cut(R, `M77 22C${(77 + x0) / 2} 34 ${x0 + 2} 52 ${x0} 72H${x1}C${x1 + 2} 50 ${(77 + x1) / 2} 34 77 22Z`, YELLOW, { bevel: 3, lift: 0.4 });
  gold(R, rect(20, 70, 114, 5));
  for (let x = 25; x < 134; x += 11) { cut(R, petal(x, 74, 180, 13, 5), x % 22 === 3 ? ROSE : TEAL); bead(R, x, 90, 2.2); }
  gold(R, "M73 20C71 10 76 8 77 2C78 8 83 10 81 20Z", { bevel: 3 });
  bead(R, 77, 19, 4.4);
  return out(R, true);
}

/** the drummer; feet on y = 172 */
export function dholi(u) {
  const R = sheet(120, 180, u);
  cut(R, "M44 100C40 128 34 146 36 168H48C52 148 56 132 62 122C66 136 70 150 72 168H84C86 140 80 116 72 100Z", CREAM);
  for (const x of [34, 70]) cut(R, `M${x} 166H${x + 14}L${x + 20} 174H${x}Z`, DEEPRED);
  cut(R, "M46 54C40 70 40 92 42 106C54 112 68 112 78 104C74 88 74 66 68 52C60 48 52 48 46 54Z", TEAL, { bevel: 6, depth: 0.6 });
  line(R, "M48 56C56 74 66 86 80 92L78 96C62 90 52 76 44 60Z");
  head(R, 56, 50);
  turban(R, 56, 48, SAFFRON);
  cut(R, "M52 62C48 76 60 88 78 86L80 77C68 78 61 72 62 62Z", TEAL);
  // the dhol at the waist
  gold(R, "M48 84C60 76 90 76 102 84C108 92 108 108 102 116C90 124 60 124 48 116C42 108 42 92 48 84Z", { bevel: 14, lift: 3 });
  for (let i = 0; i < 6; i++) { const x = 52 + i * 8; cut(R, `M${x} 80L${x + 4} 119L${x + 2.6} 119.4L${x - 1.4} 80.4Z`, DEEPRED, { lift: 0.4 }); cut(R, `M${x + 8} 80L${x + 4} 119L${x + 5.4} 119.4L${x + 9.4} 80.4Z`, DEEPRED, { lift: 0.4 }); }
  for (const x of [48, 102]) { cut(R, circle(x, 100, 6, 17), DEEPRED); cut(R, circle(x, 100, 3.6, 13), CREAM, { lift: 0 }); }
  cut(R, circle(78, 81, 4.4), SKIN);
  gold(R, "M76 82L104 62L106 66L79 85Z");
  bead(R, 105, 63, 3.6);
  return out(R, true);
}

/** the shehnai player; feet on y = 172 */
export function shehnai(u) {
  const R = sheet(120, 180, u);
  cut(R, "M34 100C30 128 24 146 22 168H34C40 150 46 134 52 124C54 138 58 152 62 168H74C74 140 70 118 62 100Z", CREAM);
  for (const x of [20, 60]) cut(R, `M${x} 166H${x + 14}L${x + 20} 174H${x}Z`, DEEPRED);
  cut(R, "M36 54C28 74 26 100 28 118C42 124 60 122 72 114C66 96 64 70 58 52C50 48 42 48 36 54Z", ROSE, { bevel: 6, depth: 0.6 });
  line(R, "M30 110C44 116 60 115 70 109L71 113C60 121 42 122 29 115Z");
  head(R, 46, 50);
  turban(R, 46, 48, YELLOW);
  gold(R, "M55 40L92 65L89 69L54 44Z", { bevel: 2, lift: 2 });
  gold(R, "M88 62C98 66 106 66 112 62L104 84C100 76 94 72 86 71Z", { bevel: 5, lift: 2 });
  cut(R, "M44 62C42 80 56 82 70 62L64 56C56 66 52 68 52 60Z", ROSE);
  cut(R, circle(68, 58, 4.2), SKIN);
  cut(R, circle(78, 62, 4), SKIN);
  return out(R, true);
}

/** a woman of the family with the kalash on her head; feet on y = 172 */
export function bearer(u) {
  const R = sheet(90, 180, u);
  cut(R, "M32 100C28 126 18 148 14 170C32 176 62 176 76 168C68 146 62 122 58 100Z", YELLOW, { bevel: 6, depth: 0.6 });
  cut(R, "M15 163C32 169 60 169 74 161L76 168C62 176 32 176 14 170Z", RED);
  for (let x = 24; x <= 64; x += 10) cut(R, petal(x, 160, 0, 12, 3.6), ROSE);
  cut(R, "M34 70C32 84 32 94 32 102C42 106 52 106 58 102C58 92 58 82 54 70C48 66 40 66 34 70Z", GREEN);
  cut(R, "M32 72C40 92 52 102 64 104C70 126 74 146 78 160C66 160 58 140 52 118C40 108 30 92 30 80Z", RED, { bevel: 4 });
  head(R, 44, 68);
  cut(R, "M35 45C24 54 20 80 24 104L36 94C32 76 36 62 42 56Z", RED, { bevel: 3 });
  cut(R, circle(33, 57, 7), HAIR);
  // the raised arm and the pot
  cut(R, "M50 76C66 70 70 54 62 38L55 41C60 54 56 64 46 68Z", SKIN);
  cut(R, "M28 45C28 40 60 40 60 45L56 49H32Z", RED);
  gold(R, "M32 42C20 26 34 16 44 18C54 16 68 26 56 42Z", { bevel: 12, lift: 2 });
  gold(R, rect(34, 14, 20, 5));
  for (const a of [-58, -22, 22, 58]) cut(R, petal(44, 15, a, 14, 4), GREEN);
  cut(R, circle(44, 10, 6), "#8a4a22", { bevel: 5, depth: 0.8 });
  return out(R, true);
}

/** the road below: a gold-edged band with flowers, also the foot of the last page */
export function border(u) {
  const R = sheet(390, 100, u);
  cut(R, rect(-4, 34, 398, 70), (a, b) => mix(hex("#8d1a16"), hex("#3d0810"), clamp((b - 34) / 66)), flat);
  for (const [y, h] of [[32, 5], [42, 2], [93, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let x = 0; x <= 390; x += 39) {
    marigold(R, x, 68, 11);
    for (const a of [-90, 90]) cut(R, petal(x + 19.5, 68, a, 12, 3), ROSE);
    bead(R, x + 19.5, 68, 3.4);
  }
  for (let x = 6.5; x < 390; x += 13) cut(R, petal(x, 34, 0, 9, 4), x % 26 < 13 ? SAFFRON : YELLOW);
  return out(R, true);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(6) + h(14), { bevel: 4, lift: 3 });
  cut(R, o(14) + h(24), RED, { bevel: 4 });
  gold(R, o(24) + h(30), { bevel: 2.5, lift: 2 });
  for (let y = 170; y < 350; y += 18) for (const x of [19, 261]) bead(R, x, y, 3);
  for (let x = 37; x < 250; x += 18.8) bead(R, x, 349, 3);
  marigold(R, 140, 20, 16); marigold(R, 112, 26, 10, ROSE); marigold(R, 168, 26, 10, ROSE);
  marigold(R, 20, 352, 15); marigold(R, 260, 352, 15);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 20} 16L${95 + s * 92} 17L${95 + s * 20} 18.4Z`);
    for (const [a, r] of [[30, 4], [46, 3], [60, 2.2]]) bead(R, 95 + s * a, 17, r);
  }
  marigold(R, 95, 17, 14);
  return out(R, true);
}

/** one arched tile with the sign of the celebration */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, doorway(8, 124, 56, 2, 128, 4, 0.34), { bevel: 4, lift: 3 });
  cut(R, doorway(14, 118, 58, 10, 122, 4, 0.34), (a, b) => mix(hex("#b02a1e"), hex("#5c0f14"), clamp((b - 10) / 112)), { bevel: 3 });
  icon(R);
  return out(R, true);
}
const fire = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) cut(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, c, { bevel: 1.5 }); };
const LIME = "#6fae2f";
const icons = {
  haldi(R) {
    for (const a of [-70, -40, 40, 70]) cut(R, petal(66, 84, a, 32, 8), LIME, { bevel: 6 });
    cut(R, "M44 76C50 56 58 60 66 52C74 60 84 56 88 76Z", YELLOW, { bevel: 12, depth: 0.8 });
    gold(R, "M36 74L96 74C93 92 80 102 66 102C52 102 39 92 36 74Z", { bevel: 12, lift: 3 }); gold(R, rect(50, 103, 32, 5));
  },
  mehndi(R) {
    gold(R, "M55 108L53 92C48 86 40 78 37 71C36 67 42 65 46 69L53 77L52 50C52 44 59 44 59 50L61 71L62 42C62 37 69 37 69 42L70 71L72 46C72 41 79 41 79 46L79 73L82 57C83 52 90 53 89 59L86 85C85 93 81 96 80 108Z", { bevel: 5, lift: 3 });
    for (let i = 0; i < 8; i++) cut(R, petal(68, 85, i * 45, 10, 2.8), DEEPRED);
    for (const [x, y] of [[55.5, 51], [65.5, 44], [75.5, 48], [85.5, 59], [42, 70]]) cut(R, circle(x, y, 2.4), DEEPRED);
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 30} 100L${66 + s * 22} 46L${66 + s * 28} 51L${66 - s * 24} 105Z`, { bevel: 3, lift: s + 3 });
      for (const t of [0.3, 0.55, 0.8]) cut(R, circle(66 - s * 27 + s * 52 * t, 102 - 54 * t, 3.8), t === 0.55 ? LIME : ROSE, { bevel: 4 });
      cut(R, circle(66 + s * 28, 44, 5.6), ROSE, { bevel: 6 });
    }
    for (const [x, y] of [[66, 42], [40, 70], [92, 70]]) bead(R, x, y, 3.4);
  },
  dhol(R) {
    gold(R, "M38 62C51 51 81 51 94 62L94 90C81 103 51 103 38 90Z", { bevel: 15, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 42 + i * 9.6; cut(R, `M${x} 62L${x + 4.8} 92L${x + 3.4} 92.5L${x - 1.4} 63Z`, DEEPRED); cut(R, `M${x + 9.6} 62L${x + 4.8} 92L${x + 6.2} 92.5L${x + 11} 63Z`, DEEPRED); }
    for (const x of [39, 93]) { gold(R, circle(x, 76, 6.4, 15), { bevel: 3, lift: 2 }); cut(R, circle(x, 76, 3.6, 11), CREAM); }
    gold(R, "M42 40L70 55L68 58L40 43Z"); gold(R, "M90 40L62 55L64 58L92 43Z"); bead(R, 41, 41, 3.8); bead(R, 91, 41, 3.8);
  },
  mandap(R) {
    gold(R, rect(34, 100, 64, 5)); gold(R, rect(30, 106, 72, 4));
    for (const x of [39, 54, 72, 87]) gold(R, rect(x, 64, 6, 36), { bevel: 3 });
    gold(R, "M32 64C38 52 52 54 66 36C80 54 94 52 100 64Z", { bevel: 10, lift: 2.5 });
    for (let x = 38; x < 98; x += 8.2) cut(R, petal(x, 65, 180, 8, 3.2), YELLOW);
    bead(R, 66, 33, 4); fire(R, 66, 98, 0.75);
  },
  varmala(R) {
    for (let i = 0; i < 24; i++) {
      const t = (i * 2 * PI) / 24;
      marigold(R, 66 + Math.sin(t) * 27, 70 - Math.cos(t) * 31, 7.4, i % 3 === 0 ? ROSE : i % 3 === 1 ? SAFFRON : YELLOW);
    }
    for (const k of [-26, 0, 26]) gold(R, petal(66, 101, 180 + k, 14, 3.4), { bevel: 2 });
  },
  diya(R) {
    for (const a of [-75, -48, 48, 75]) cut(R, petal(66, 98, a, 32, 8), LIME, { bevel: 6 });
    gold(R, "M38 80L94 80C90 96 79 103 66 103C53 103 42 96 38 80Z", { bevel: 11, lift: 3 }); gold(R, circle(66, 80, 29, 4));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 9, 90, 2.2);
    fire(R, 66, 78, 1.45);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) cut(R, petal(66, 66, a, 30, 7), LIME, { bevel: 5 });
    cut(R, "M54 58C54 34 78 34 78 58Z", "#8a4a22", { bevel: 9, depth: 0.8 }); gold(R, rect(50, 60, 32, 6));
    gold(R, "M56 68C34 78 41 106 66 106C91 106 98 78 76 68Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 106, 28, 5));
    for (const x of [54, 66, 78]) cut(R, circle(x, 86, 3.4), RED, { bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => tile(u, icons[k]);
