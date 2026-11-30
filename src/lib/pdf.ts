import "server-only";
import { chromium, type Browser } from "playwright-core";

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
export async function renderPdf(url: string, overflowSelector?: string): Promise<{ pdf: Buffer; overflowingPages: number[] }> {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    const res = await page.goto(url, { waitUntil: "networkidle", timeout: 45_000 });
    if (!res || !res.ok()) throw new Error(`Print page returned ${res?.status() ?? "no response"}`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))),
      );
    });
    await page.emulateMedia({ media: "print" });
    // Pages whose content is taller than the page (would be clipped in print).
    const overflowingPages = overflowSelector
      ? await page.evaluate((sel) => [...document.querySelectorAll(sel)].flatMap((el, i) => (el.scrollHeight - el.clientHeight > 2 ? [i + 1] : [])), overflowSelector)
      : [];
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    return { pdf: Buffer.from(pdf), overflowingPages };
  } finally {
    await browser.close();
  }
}
