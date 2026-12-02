#!/usr/bin/env node
/**
 * Downloads every font the app uses into public/fonts and writes src/fonts/fonts.css
 * (@font-face rules with unicode-range per subset + CSS variables). Run once, commit the output:
 *   node scripts/fonts/download-fonts.mjs
 * Nothing is fetched at dev/build/runtime afterwards.
 */
import { mkdir, writeFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const OUT_FILES = path.join(ROOT, "public/fonts");
const OUT_APP = path.join(ROOT, "src/fonts/app.css");
const OUT_TEMPLATES = path.join(ROOT, "src/fonts/templates.css");
/** Families the app UI uses. Only these go in app.css, which every page loads (keep it small). */
const APP_FAMILIES = new Set(["Cormorant Garamond", "Instrument Sans", "Noto Serif Gujarati", "Noto Serif Devanagari", "Noto Sans Gujarati", "Noto Sans Devanagari"]);
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const V = ["400", "500", "600", "700"]; // weights for variable families
/** [family, weights, italic?, subsets, template var (--wf-*) or null, generic fallback] */
const FONTS = [
  ["Cormorant Garamond", ["400", "500", "600"], true, ["latin"], "cormorant", "serif"],
  ["Cinzel", ["400", "600"], false, ["latin"], "cinzel", "serif"],
  ["Marcellus", ["400"], false, ["latin"], "marcellus", "serif"],
  ["Italiana", ["400"], false, ["latin"], "italiana", "serif"],
  ["Playfair Display", V, true, ["latin"], "playfair", "serif"],
  ["Bodoni Moda", V, true, ["latin"], "bodoni", "serif"],
  ["Fraunces", V, true, ["latin"], "fraunces", "serif"],
  ["Rozha One", ["400"], false, ["latin", "devanagari"], "rozha", "serif"],
  ["Great Vibes", ["400"], false, ["latin"], "great-vibes", "cursive"],
  ["Pinyon Script", ["400"], false, ["latin"], "pinyon", "cursive"],
  ["Instrument Sans", V, false, ["latin"], "instrument", "sans-serif"],
  ["Jost", V, false, ["latin"], "jost", "sans-serif"],
  ["Manrope", V, false, ["latin"], "manrope", "sans-serif"],
  ["Lora", V, true, ["latin"], "lora", "serif"],
  ["Noto Serif Gujarati", ["400", "500", "600"], false, ["gujarati"], "noto-serif-gujarati", "serif"],
  ["Mukta Vaani", ["400", "600"], false, ["gujarati"], "mukta-vaani", "sans-serif"],
  ["Hind Vadodara", ["400", "600"], false, ["gujarati"], "hind-vadodara", "sans-serif"],
  ["Noto Serif Devanagari", ["400", "500", "600"], false, ["devanagari"], "noto-serif-devanagari", "serif"],
  ["Tiro Devanagari Hindi", ["400"], true, ["devanagari"], "tiro-devanagari", "serif"],
  ["Hind", ["400", "600"], false, ["devanagari"], "hind", "sans-serif"],
  ["Yatra One", ["400"], false, ["devanagari"], "yatra", "serif"],
  ["Gloock", ["400"], false, ["latin"], "gloock", "serif"],
  ["Rasa", ["400", "500", "600"], true, ["latin", "gujarati"], "rasa", "serif"],
  ["Prata", ["400"], false, ["latin"], "prata", "serif"],
  ["Gilda Display", ["400"], false, ["latin"], "gilda", "serif"],
  ["Libre Caslon Display", ["400"], false, ["latin"], "libre-caslon-display", "serif"],
  ["Rufina", ["400", "700"], false, ["latin"], "rufina", "serif"],
  ["Cormorant Infant", ["300", "400", "500"], true, ["latin"], "cormorant-infant", "serif"],
  ["DM Sans", V, false, ["latin"], "dm-sans", "sans-serif"],
  ["Instrument Serif", ["400"], true, ["latin"], "instrument-serif", "serif"],
  ["Newsreader", ["300", "400", "500"], true, ["latin"], "newsreader", "serif"],
  ["Castoro", ["400"], true, ["latin"], "castoro", "serif"],
  ["Noto Serif Display", ["300", "400", "500"], true, ["latin"], "noto-serif-display", "serif"],
  ["Inter", ["400", "500", "600"], false, ["latin"], "inter", "sans-serif"],
  ["Young Serif", ["400"], false, ["latin"], "young-serif", "serif"],
  ["Figtree", ["400", "500", "600"], false, ["latin"], "figtree", "sans-serif"],
  ["Antic Didone", ["400"], false, ["latin"], "antic-didone", "serif"],
  ["Hanken Grotesk", ["400", "500", "600"], false, ["latin"], "hanken-grotesk", "sans-serif"],
  ["IBM Plex Mono", ["400", "500"], false, ["latin"], "ibm-plex-mono", "monospace"],
  // App UI only (customer form area)
  ["Noto Sans Gujarati", V, false, ["gujarati"], null, "sans-serif"],
  ["Noto Sans Devanagari", V, false, ["devanagari"], null, "sans-serif"],
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const stack = (family, generic) => `"${family}", ${generic}`;

function cssUrl(family, weights, italic) {
  const axes = italic
    ? `ital,wght@${[...weights.map((w) => `0,${w}`), ...weights.map((w) => `1,${w}`)].join(";")}`
    : `wght@${weights.join(";")}`;
  return `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:${axes}&display=swap`;
}

async function main() {
  await rm(OUT_FILES, { recursive: true, force: true });
  const faces = []; // template-only families
  const appFaces = []; // families the app UI uses (loaded on every page)
  let count = 0;

  for (const [family, weights, italic, subsets] of FONTS) {
    const res = await fetch(cssUrl(family, weights, italic), { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`${family}: HTTP ${res.status}`);
    const css = await res.text();
    const dir = path.join(OUT_FILES, slug(family));
    await mkdir(dir, { recursive: true });
    const saved = new Map(); // remote url -> local path (variable fonts reuse one file)

    for (const m of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g)) {
      const [, subset, body] = m;
      if (!subsets.includes(subset)) continue;
      const remote = body.match(/url\(([^)]+)\)/)[1];
      let local = saved.get(remote);
      if (!local) {
        const name = `${subset}-${createHash("sha1").update(remote).digest("hex").slice(0, 8)}.woff2`;
        const buf = Buffer.from(await (await fetch(remote)).arrayBuffer());
        await writeFile(path.join(dir, name), buf);
        local = `/fonts/${slug(family)}/${name}`;
        saved.set(remote, local);
        count++;
      }
      (APP_FAMILIES.has(family) ? appFaces : faces).push(`/* ${family} — ${subset} */\n@font-face {${body.replace(remote, local).replace(/\n\s*/g, "\n  ").replace(/\n  $/, "\n")}}`);
    }
    console.log(`✓ ${family}`);
  }

  const vars = FONTS.filter((f) => f[4]).map(([family, , , , v, g]) => `  --wf-${v}: ${stack(family, g)};`);
  const header = "/* GENERATED by scripts/fonts/download-fonts.mjs — do not edit. Files live in public/fonts. */";
  const templates = `${header}
/* Template-only fonts: imported by the wedding-site layout only. App fonts come from app.css. */

${faces.join("\n\n")}

:root {
${vars.join("\n")}
}
`;
  const out = `${header}

${appFaces.join("\n\n")}

/* App UI fonts. Put one of these classes on <html>. */
.fonts-site {
  --font-display: ${stack("Cormorant Garamond", "serif")};
  --font-sans: ${stack("Instrument Sans", "sans-serif")};
  --font-gujarati: ${stack("Noto Serif Gujarati", "serif")};
  --font-devanagari: ${stack("Noto Serif Devanagari", "serif")};
}
.fonts-form {
  --font-display: ${stack("Cormorant Garamond", "serif")};
  --font-sans: ${stack("Instrument Sans", "sans-serif")};
  --font-gujarati: ${stack("Noto Sans Gujarati", "sans-serif")};
  --font-devanagari: ${stack("Noto Sans Devanagari", "sans-serif")};
}
`;
  await mkdir(path.dirname(OUT_APP), { recursive: true });
  await writeFile(OUT_APP, out);
  await writeFile(OUT_TEMPLATES, templates);

  // Above-the-fold marketing fonts (latin, upright) to <link rel="preload">.
  const preloads = [...appFaces.join("\n").matchAll(/font-family: '(Cormorant Garamond|Instrument Sans)';\n\s*font-style: normal;[\s\S]*?src: url\((\/fonts\/[^)]+\/latin-[^)]+)\)/g)].map((m) => m[2]);
  await writeFile(
    path.join(ROOT, "src/fonts/preload.ts"),
    `// GENERATED by scripts/fonts/download-fonts.mjs — do not edit.\nexport const appFontPreloads = ${JSON.stringify([...new Set(preloads)])} as const;\n`,
  );
  console.log(`\n${count} font files; ${appFaces.length} app + ${faces.length} template @font-face rules`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
