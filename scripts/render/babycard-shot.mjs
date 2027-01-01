// Screenshots of baby shower eCards without the dev server (each card in about 2 seconds).
//   node scripts/render/babycard-shot.mjs <key|all> [outDir=test-results/babycard] [--full | --thumb | --one=en-full]
// Default: one sheet per card (<key>.png) with English, Gujarati, Hindi, long names, mother only, and photo.
// --full: one 540px png per state. --one=<state>: only that state at 540px. --thumb: writes public/templates/babycard/<key>/thumb.webp.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";

const [which, ...rest] = process.argv.slice(2);
const out = rest.find((a) => !a.startsWith("--")) ?? "test-results/babycard";
const flag = (n) => rest.find((a) => a.startsWith(`--${n}`));
mkdirSync(out, { recursive: true });

const entry = `
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siteStyle } from "@/templates/engine/style";
import { cardFonts } from "@/templates/sections/ecard/fonts";
import { babycardKeys } from "@/templates/sections/babycard/keys";
import { babycardFields } from "@/templates/sections/babycard/fields";
import { sampleBabyShower as S } from "@/templates/sections/babycard/sample";
import { babycardStrings } from "@/templates/sections/babycard/strings";
const L = (en, gu, hi) => ({ en, gu, hi });
const long = { ...S, groom: { name: L("Dhanyalakshmi Venkataraman", "સિદ્ધેશ્વરીબા જાડેજા", "राजराजेश्वरी चतुर्वेदी") }, bride: { name: L("Siddharthrajsinh Chudasama", "સિદ્ધાર્થરાજસિંહ જાડેજા", "पुरुषोत्तमनारायण चतुर्वेदी") },
  invitation: L("With the blessings of our elders, please come with your whole family and friends to bless the mother and the little one we are waiting for.", "વડીલોના આશીર્વાદથી, આપ સહપરિવાર પધારી માતા અને આવનાર બાળકને આપના શુભ આશીર્વાદ આપશો એવી નમ્ર વિનંતી.", "बड़ों के आशीर्वाद से, आप सपरिवार पधारकर माँ और आने वाले शिशु को अपना शुभ आशीर्वाद दें, यही विनम्र निवेदन।"),
  blessing: "॥ श्री गणेशाय नमः ॥",
  families: [{ title: L("Smt. Hansaben & Shri Jayantilal Chudasama and family", "શ્રીમતી હંસાબેન અને શ્રી જયંતીલાલ જાડેજા પરિવાર", "श्रीमती हंसाबेन एवं श्री जयंतीलाल चतुर्वेदी परिवार"), members: [] }],
  events: [{ ...S.events[0], name: L("Seemantham Ceremony", "શ્રીમંત સંસ્કાર વિધિ", "गोद भराई रस्म एवं भोज"), venue: "Shree Umiya Parijat Community Hall", address: "2nd floor, near Sargam Shopping Centre, Ghod Dod Road, Surat 395007" }, { ...S.events[0], id: "l", name: L("Lunch", "ભોજન", "भोजन"), startsAt: "2029-01-21T13:00:00+05:30" }] };
const bare = { ...S, bride: { name: {} }, date: null, city: {}, invitation: {}, events: [], families: [], contacts: [] };
const states = { "en-full": [S, "en"], "gu-full": [S, "gu"], "hi-full": [S, "hi"], "en-long": [long, "en"], "gu-long": [long, "gu"], "hi-long": [long, "hi"], "en-bare": [bare, "en"], "en-photo": [{ ...S, heroImage: "/__photo.webp" }, "en"] };
export const keys = babycardKeys;
export const names = Object.keys(states);
export function card(key, Card, theme, state) {
  const [data, locale] = states[state];
  return renderToStaticMarkup(h("div", { lang: locale, style: siteStyle({ ...theme, base: key }) }, h("article", { className: "ec-card", "data-card": key, style: cardFonts(theme) }, h(Card, { f: babycardFields(data, locale, key), s: babycardStrings[locale], locale }))));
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
const base = readFileSync("src/templates/sections/ecard/ecard.css", "utf8").replace(/@import[^;]+;/g, "") + ".ec-card :where(*){font-family:inherit} .ec-card{width:100%!important;min-width:0!important;box-shadow:none!important}";
const photo = await sharp({ create: { width: 900, height: 1200, channels: 3, background: "#b9a08c" } }).composite([{ input: Buffer.from('<svg width="900" height="1200"><rect width="900" height="1200" fill="#c9b39c"/><circle cx="450" cy="430" r="190" fill="#7d5b48"/><path d="M90 1200c20-380 190-520 360-520s340 140 360 520z" fill="#a8485a"/></svg>') }]).webp().toBuffer();
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const key of keys) {
    const dir = `src/templates/sections/babycard/designs/${key}`;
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
      if (flag("thumb")) await sharp(png).webp({ quality: 80, effort: 6 }).toFile(`public/templates/babycard/${key}/thumb.webp`);
      else await sharp(png).toFile(file);
    };
    if (flag("thumb")) { mkdirSync(`public/templates/babycard/${key}`, { recursive: true }); await shoot(states); }
    else if (single) for (const s of states) await shoot([s], `${out}/${key}-${s}.png`);
    else await shoot(states, `${out}/${key}.png`);
    await page.close();
    console.log(key, "done");
  }
} finally { await browser.close(); }
