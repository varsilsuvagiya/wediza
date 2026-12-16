import "server-only";
import { chromium, type Browser } from "playwright-core";
import { PDFDocument } from "pdf-lib";
import { log } from "@/lib/log";
import { ART_HEADER } from "@/lib/print-art";

/**
 * Launch headless Chromium.
 * - Vercel/AWS: @sparticuz/chromium (bundled, serverless-friendly build)
 * - Local: CHROMIUM_EXECUTABLE_PATH, or the browser installed by `npx playwright install chromium`
 */
async function launch(): Promise<Browser> {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const sparticuz = (await import("@sparticuz/chromium")).default;
    return chromium.launch({ args: sparticuz.args, executablePath: await sparticuz.executablePath(), headless: true });
  }
  return chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, headless: true });
}

/**
 * Render a URL to a vector PDF (real text, embedded subset fonts) using the page's CSS @page size.
 * Waits for web fonts and images so Gujarati/Devanagari never fall back to a system font.
 */
export async function renderPdf(url: string, overflowSelector?: string, opts: { artToken?: string } = {}): Promise<{ pdf: Buffer; overflowingPages: number[] }> {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    if (opts.artToken) {
      // Only requests for this site's protected artwork carry the token; other origins never see it.
      const origin = new URL(url).origin;
      const token = opts.artToken;
      await page.route(
        (u) => u.origin === origin && /^\/(templates\/[a-z]+\/kankotri|api\/art)\//.test(u.pathname),
        (route) => route.continue({ headers: { ...route.request().headers(), [ART_HEADER]: token } }),
      );
    }
    const res = await page.goto(url, { waitUntil: "networkidle", timeout: 45_000 });
    if (!res || !res.ok()) throw new Error(`Print page returned ${res?.status() ?? "no response"}`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))),
      );
    });
    // Text windows of the traditional kankotri shrink their text to fit; wait until each has finished.
    await page.waitForFunction(() => !document.querySelector("[data-kt-fit]:not([data-fitted])"), null, { timeout: 8000 }).catch(() => {});
    await shrinkImages(page);
    await page.emulateMedia({ media: "print" });
    // Pages whose content is taller than the page (would be clipped in print).
    const overflowingPages = overflowSelector
      ? await page.evaluate((sel) => [...document.querySelectorAll(sel)].flatMap((el, i) => (el.scrollHeight - el.clientHeight > 2 ? [i + 1] : [])), overflowSelector)
      : [];
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    return { pdf: await stampOwnership(Buffer.from(pdf)), overflowingPages };
  } finally {
    await browser.close();
  }
}

/**
 * Record Wediza as the design owner in the PDF's metadata. Nothing visible changes and printing stays open.
 * A failure returns the original file: a deliverable matters more than its metadata.
 */
export async function stampOwnership(pdf: Buffer): Promise<Buffer> {
  try {
    const doc = await PDFDocument.load(pdf, { updateMetadata: false });
    doc.setAuthor("Wediza");
    doc.setCreator("Wediza");
    doc.setProducer("Wediza");
    doc.setSubject(`Design © ${new Date().getFullYear()} Wediza. Licensed for the couple's personal use.`);
    return Buffer.from(await doc.save());
  } catch (e) {
    log.warn("pdf.metadata_failed", { error: e });
    return pdf;
  }
}

/**
 * Chromium embeds raster images in a PDF without recompressing them (a WebP becomes a huge lossless bitmap).
 * Before printing, redraw every <img> at about 150 dpi of the size it is shown at: opaque images become JPEG (embedded
 * as-is, 10x smaller), images with transparency stay PNG but at the smaller size. Cross-origin images that taint the
 * canvas are left alone. Pure optimisation: a failure never changes the layout.
 */
async function shrinkImages(page: import("playwright-core").Page) {
  await page.evaluate(async () => {
    const DPI_SCALE = 150 / 96;
    const ALPHA_DPI = 105;
    const cache = new Map<string, string>();
    const imgs = Array.from(document.images).filter((i) => i.naturalWidth > 0 && i.src && !i.src.startsWith("data:") && !i.src.endsWith(".svg"));
    for (const img of imgs) {
      try {
        const r = img.getBoundingClientRect();
        const shown = Math.max(r.width, r.height, 1);
        // Pages scaled with a CSS transform report their on-screen size; use the larger of that and the layout size.
        const w0 = Math.max(img.offsetWidth, r.width), h0 = Math.max(img.offsetHeight, r.height);
        const target = Math.min(1, (Math.max(w0, h0, shown) * DPI_SCALE) / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * target)), h = Math.max(1, Math.round(img.naturalHeight * target));
        if (target > 0.95 && img.naturalWidth * img.naturalHeight < 250_000) continue;
        const key = `${img.currentSrc || img.src}|${w}x${h}`;
        const hit = cache.get(key);
        if (hit) {
          img.removeAttribute("srcset");
          img.src = hit;
          continue;
        }
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        if (!ctx) continue;
        ctx.drawImage(img, 0, 0, w, h);
        const px = ctx.getImageData(0, 0, w, h).data;
        let opaque = true;
        for (let i = 3; i < px.length; i += 4 * 7) if (px[i] < 250) { opaque = false; break; }
        let url: string;
        if (opaque) {
          url = c.toDataURL("image/jpeg", 0.85);
        } else {
          // Transparent art can only be a (lossless, large) PNG: draw it smaller, about 105 dpi, which stays smooth at A5.
          const k = Math.min(1, ALPHA_DPI / 150);
          const c2 = document.createElement("canvas");
          c2.width = Math.max(1, Math.round(w * k)); c2.height = Math.max(1, Math.round(h * k));
          c2.getContext("2d")!.drawImage(c, 0, 0, c2.width, c2.height);
          url = c2.toDataURL("image/png");
        }
        cache.set(key, url);
        img.removeAttribute("srcset");
        img.removeAttribute("loading");
        img.src = url;
        await (img.decode ? img.decode().catch(() => {}) : Promise.resolve());
      } catch {
        /* tainted canvas or decode error: keep the original */
      }
    }

    // SVG <image> (painted borders cut from a card through patterns) is embedded once per use, losslessly: replace each
    // source with one JPEG at half size. The element keeps its width/height, so the crops stay where they were.
    const svgCache = new Map<string, string>();
    for (const el of Array.from(document.querySelectorAll("svg image"))) {
      const href = el.getAttribute("href") ?? el.getAttribute("xlink:href") ?? "";
      if (!href || href.startsWith("data:") || href.endsWith(".svg")) continue;
      try {
        let url = svgCache.get(href);
        if (!url) {
          const im = new Image();
          im.src = href;
          await im.decode();
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(im.naturalWidth / 2));
          c.height = Math.max(1, Math.round(im.naturalHeight / 2));
          c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
          url = c.toDataURL("image/jpeg", 0.85);
          svgCache.set(href, url);
        }
        el.setAttribute("href", url);
      } catch {
        /* keep the original */
      }
    }
  });
}
