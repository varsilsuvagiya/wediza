// Fine line drawings as SVG: the mandala behind the prayer and the reply form, a lotus, and a border of paisleys.
import { petal } from "./motifs.mjs";

const r1 = (n) => +n.toFixed(1);
/** petal outline, base at 0,0, tip at 0,-1, scaled to length l */
const outline = (w, l, belly, tip) => petal(w, belly, tip).replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (n) => r1(+n * l)).replace(/([MCZ]) ?/g, "$1").replace(/ -/g, "-");
const svg = (w, h, body, ink = "#a9782f", width = 1.2) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>\n`;

/** rings of petals around a centre; every ring is drawn once and turned */
export function mandala(size = 640) {
  const c = size / 2, defs = [], use = [];
  const ring = (id, n, at, shape, off = 0) => {
    defs.push(`<g id="${id}">${shape(at)}</g>`);
    for (let i = 0; i < n; i++) use.push(`<use href="#${id}"${off + i ? ` transform="rotate(${r1(off + (i * 360) / n)})"` : ""}/>`);
  };
  const leaf = (w, l, b = 0.5, t = 0.22) => (at) => `<path transform="translate(0-${at})" d="${outline(w, l, b, t)}"/>`;
  const both = (...f) => (at) => f.map((g) => g(at)).join("");
  const dot = (d, r) => (at) => `<circle cy="-${r1(at + d)}" r="${r}"/>`;
  const circle = (r) => use.push(`<circle r="${r}"/>`);
  ring("a", 36, 244, both(leaf(0.2, 58), leaf(0.1, 38), dot(66, 2.6)));
  ring("b", 36, 244, leaf(0.17, 40, 0.5, 0.3), 5);
  circle(241); circle(229);
  ring("c", 72, 235, dot(0, 2.4));
  ring("d", 24, 128, both(leaf(0.19, 94), leaf(0.12, 66), dot(76, 2.2)));
  ring("e", 24, 128, leaf(0.13, 70, 0.55, 0.3), 7.5);
  circle(126); circle(115);
  ring("f", 40, 120.5, dot(0, 2.2));
  ring("g", 16, 48, both(leaf(0.24, 62), leaf(0.13, 42)));
  ring("h", 16, 48, leaf(0.16, 44, 0.55, 0.3), 11.25);
  circle(46);
  ring("i", 10, 6, both(leaf(0.3, 36), leaf(0.14, 22)));
  circle(6);
  return svg(size, size, `<defs>${defs.join("")}</defs><g transform="translate(${c} ${c})">${use.join("")}</g>`);
}

/** lotus in full bloom, seen from the side */
export function lotus() {
  const p = (a, l, w, x = 0, y = 0) => `<path transform="translate(${100 + x} ${100 + y})rotate(${a})" d="${outline(w, l, 0.5, 0.18)}"/>`;
  const back = [-78, 78, -56, 56, -34, 34, -12, 12].map((a) => p(a, 84, 0.2)).join(""), front = [-66, 66, -44, 44, -22, 22, 0].map((a) => p(a, 68, 0.24)).join("");
  const heart = [-30, 30, -10, 10].map((a) => p(a, 46, 0.26)).join("");
  return svg(200, 122, `<g opacity=".55">${back}</g>${front}<g opacity=".8">${heart}</g><path d="M36 106C60 118 140 118 164 106M62 113C80 121 120 121 138 113"/>`);
}

/** paisleys on a running stem, repeats sideways every 96 px */
export function paisley() {
  const one = (x, flip) => `<g transform="translate(${x} 0)${flip ? "scale(-1 1)" : ""}"><path d="M-3 44C-14 43-19 34-16 23C-13 12-3 6 7 7C14 8 16 15 11 17C8 18 6 15 8 13C3 14 1 19 5 24C11 31 9 45-3 44Z"/><path d="M-4 39C-11 38-14 31-11 23C-9 17-4 13 0 12C-3 18-1 23 2 28C5 34 2 40-4 39Z" opacity=".65"/><circle cx="-4.6" cy="30" r="2.3"/><circle cx="-6.6" cy="23.4" r="1"/><path d="M-19 25L-22 23.5M-18 18L-21 15.5M-14 12.5L-16 9.5M-8 8.5L-9 5" opacity=".75"/></g>`;
  const sprig = (x) => `<path d="M${x} 43C${x} 36 ${x} 31 ${x} 26M${x} 26C${x - 5} 22 ${x - 5} 15 ${x} 10C${x + 5} 15 ${x + 5} 22 ${x} 26M${x} 38C${x - 6} 38 ${x - 9} 34 ${x - 9} 29C${x - 4} 29 ${x} 32 ${x} 38C${x} 32 ${x + 4} 29 ${x + 9} 29C${x + 9} 34 ${x + 6} 38 ${x} 38"/>`;
  return svg(96, 52, `<path d="M0 47H96M0 2.5H96" /><path d="M0 50H96" stroke-dasharray="0 6" stroke-width="2.4"/>${one(24, false)}${one(72, true)}${sprig(48)}<g transform="translate(-48 0)">${sprig(48)}</g><g transform="translate(48 0)">${sprig(48)}</g>`, "#a9782f", 1.1);
}
