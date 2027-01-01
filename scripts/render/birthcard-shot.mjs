// Screenshots of birth announcement eCards without the dev server (each card in about 2 seconds).
//   node scripts/render/birthcard-shot.mjs <key|all> [outDir=test-results/birthcard] [--full | --thumb | --one=en-full]
// Default: one sheet per card (<key>.png) with the 8 states below (normal, everything filled in with a photo, long texts, only "It's a boy").
// --full: one 540px png per state. --one=<state>: only that state at 540px. --thumb: writes public/templates/birthcard/<key>/thumb.webp.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";

const [which, ...rest] = process.argv.slice(2);
const out = rest.find((a) => !a.startsWith("--")) ?? "test-results/birthcard";
const flag = (n) => rest.find((a) => a.startsWith(`--${n}`));
mkdirSync(out, { recursive: true });

const entry = `
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siteStyle } from "@/templates/engine/style";
import { cardFonts } from "@/templates/sections/ecard/fonts";
import { birthcardKeys } from "@/templates/sections/birthcard/keys";
import { birthcardFields } from "@/templates/sections/birthcard/fields";
import { sampleBirthFor } from "@/templates/sections/birthcard/sample";
import { birthcardStrings } from "@/templates/sections/birthcard/strings";
const L = (en, gu, hi) => ({ en, gu, hi });
const states = {
  "en-full": [(S) => S, "en"], "gu-full": [(S) => S, "gu"], "hi-full": [(S) => S, "hi"],
  "en-rich": [rich, "en"], "gu-rich": [rich, "gu"], "hi-rich": [rich, "hi"],
  "en-long": [long, "en"], "en-bare": [bare, "en"],
};
// Everything filled in, with a photo, grandparents and a blessing line.
function rich(S) {
  return { ...S, heroImage: "/__photo.webp", blessing: "॥ श्री गणेशाय नमः ॥", grandparents: L("Smt. Kantaben and Shri Ramesh Desai", "શ્રીમતી કાન્તાબેન અને શ્રી રમેશભાઈ દેસાઈ", "श्रीमती कांताबेन और श्री रमेशभाई देसाई") };
}
function long(S) {
  const r = rich(S);
  return { ...r, groom: { name: {}, parents: L("Dr. Aishwarya Brahmbhatt and Dr. Krishnakumar Brahmbhatt", "", "") }, invitation: L("With the blessings of our elders and the love of our whole family, we are overjoyed to share the news of our first child with all of you.", "", ""),
    events: [{ ...S.events[0], name: L("Welcome Lunch and Blessings", "", ""), venue: "Shree Umiya Community Centre", address: "Near Sargam Shopping Centre, opposite BRTS stop, S. G. Highway, Ahmedabad 380054" }] };
}
// No facts, no party, no photo: only the birth date.
function bare(S) {
  return { ...S, groom: { name: {} }, city: {}, invitation: {}, events: [], contacts: [], birth: undefined };
}
export const keys = birthcardKeys;
export const names = Object.keys(states);
export function card(key, Card, theme, state) {
  const [make, locale] = states[state];
  const data = make(sampleBirthFor(key));
  return renderToStaticMarkup(h("div", { lang: locale, style: siteStyle({ ...theme, base: key }) }, h("article", { className: "ec-card", "data-card": key, style: cardFonts(theme) }, h(Card, { f: birthcardFields(data, locale, key), s: birthcardStrings[locale], locale }))));
}`;
const bundle = async (contents) => {
  const r = await build({ stdin: { contents, resolveDir: process.cwd(), loader: "tsx" }, bundle: true, write: false, format: "cjs", platform: "node", jsx: "automatic", tsconfig: "tsconfig.json", external: ["react", "react-dom"], logLevel: "error" });
  const m = { exports: {} };
  new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, createRequire(`${process.cwd()}/package.json`));
  return m.exports;
};
const kit = await bundle(entry);
const keys = which === "all" ? [...kit.keys] : which.split(",");
const reset = `*,::before,::after{box-sizing:border-box;border:0 solid;margin:0;padding:0}html{line-height:1.5}h1,h2,h3,h4{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}small{font-size:80%}ol,ul,menu{list-style:none}img,svg,video,canvas{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}`;
const fonts = readFileSync("src/fonts/app.css", "utf8") + readFileSync("src/fonts/templates.css", "utf8");
const base = readFileSync("src/templates/sections/ecard/ecard.css", "utf8").replace(/@import[^;]+;/g, "") + ".ec-card{font-synthesis:none} .ec-card :where(*){font-family:inherit} .ec-card{font-synthesis:none} .ec-card{width:100%!important;min-width:0!important;box-shadow:none!important}";
const photo = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><defs><radialGradient id="g" cx=".5" cy=".42"><stop offset="0" stop-color="#efe3d6"/><stop offset="1" stop-color="#b79f8a"/></radialGradient></defs><rect width="900" height="1200" fill="url(#g)"/><ellipse cx="450" cy="760" rx="330" ry="400" fill="#f6f0e6"/><circle cx="450" cy="520" r="175" fill="#c68f6c"/><path d="M265 500q0-210 185-210t185 210q-60-90-185-90t-185 90z" fill="#f6f0e6"/><path d="M370 540q22 14 44 0M486 540q22 14 44 0M430 610q20 12 40 0" stroke="#6b4331" stroke-width="7" fill="none" stroke-linecap="round"/></svg>')).webp().toBuffer();
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const key of keys) {
    const dir = `src/templates/sections/birthcard/designs/${key}`;
    const { Card, theme } = await bundle(`export { Card } from "./${dir}/card"; export { theme } from "./${dir}/theme";`);
    const css = readFileSync(`${dir}/card.css`, "utf8");
    const one = flag("one")?.split("=")[1];
    const states = flag("thumb") ? ["en-full"] : one ? [one] : kit.names;
    const single = flag("thumb") || flag("full") || one;
    const w = flag("thumb") ? 400 : single ? 540 : 400;
    const page = await browser.newPage({ viewport: { width: single ? w : w * 4 + 50, height: single ? w * 2 : w * 4 + 40 } });
    page.on("pageerror", (e) => console.log(key, "error", e.message));
    await page.route("http://card.local/**", (r) => {
      const p = decodeURIComponent(new URL(r.request().url()).pathname);
      if (p === "/") return r.fulfill({ contentType: "text/html", body: `<!doctype html><html class="fonts-site"><meta charset=utf-8><style>${reset}</style><style>${fonts}</style><style>${base}</style><style>${css}</style><body style="background:#888"><div id=g style="display:grid;grid-template-columns:repeat(${single ? 1 : 4},${w}px);gap:${single ? 0 : 10}px;padding:${single ? 0 : 10}px"></div>` });
      if (p === "/__photo.webp") return r.fulfill({ contentType: "image/webp", body: photo });
      if (existsSync(`public${p}`)) return r.fulfill({ body: readFileSync(`public${p}`), contentType: p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".webp") ? "image/webp" : undefined });
      console.log(key, "missing", p);
      return r.fulfill({ status: 404, body: "" });
    });
    await page.goto("http://card.local/");
    const shoot = async (list, file) => {
      await page.evaluate((h) => { document.getElementById("g").innerHTML = h; }, list.map((s) => `<div style="position:relative;width:${w}px;height:${w * 2}px;overflow:hidden">${kit.card(key, Card, theme, s)}</div>`).join(""));
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready; });
      // Text that leaves the card, or text blocks that overlap each other.
      const bad = await page.evaluate(() => [...document.querySelectorAll(".ec-card")].map((c, n) => {
        const b = c.getBoundingClientRect(), t = [];
        const walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        for (let x; (x = walk.nextNode()); ) { if (!x.data.trim() || x.parentElement.closest("[aria-hidden]")) continue; const g = document.createRange(); g.selectNodeContents(x); for (const r of g.getClientRects()) if (r.width) t.push([r, x.data.trim().slice(0, 24), x]); }
        const m = b.width * 0.03, p = new Set();
        for (const [r, s] of t) if (r.left < b.left + m || r.right > b.right - m || r.top < b.top + m || r.bottom > b.bottom - m) p.add(`edge: ${s}`);
        for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const [A, s, x] = t[i], [B, u, y] = t[j]; if (x === y) continue; const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (ox > 2 && oy > Math.min(A.height, B.height) * 0.45) p.add(`overlap: ${s} / ${u}`); }
        return [n, [...p].slice(0, 5)];
      }).filter(([, p]) => p.length));
      for (const [n, p] of bad) console.log(key, list[n], p.join(" | "));
      const png = await page.screenshot();
      if (flag("thumb")) await sharp(png).webp({ quality: 80, effort: 6 }).toFile(`public/templates/birthcard/${key}/thumb.webp`);
      else await sharp(png).toFile(file);
    };
    if (flag("thumb")) { mkdirSync(`public/templates/birthcard/${key}`, { recursive: true }); await shoot(states); }
    else if (single) for (const s of states) await shoot([s], `${out}/${key}-${s}.png`);
    else await shoot(states, `${out}/${key}.png`);
    await page.close();
    console.log(key, "done");
  }
} finally { await browser.close(); }
