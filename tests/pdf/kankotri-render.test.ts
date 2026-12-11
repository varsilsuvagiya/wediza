/**
 * Renders the sample Kankotri of every design through the real PDF function, for visual comparison.
 *   PDF_ORIGIN=http://localhost:3111 PDF_OUT=test-results/pdf/before npx vitest run -c vitest.pdf.config.ts
 * The server and this process need the same TOKEN_SECRET. PDF_NOART=1 withholds the art token (negative control: art must go missing). Compare two runs with scripts/compare-pdfs.py.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderPdf } from "@/lib/pdf";
import { artToken } from "@/lib/print-art";
import { sign } from "@/lib/tokens";
import { themeKeys } from "@/templates/engine/types";

const origin = process.env.PDF_ORIGIN;
const out = process.env.PDF_OUT;
/** Designs whose traditional card uses artwork from /templates/<design>/kankotri/. */
const ART = ["bellissimo", "cathedral", "emerald", "ivory", "midnight", "orchid", "patola", "peony", "rose", "sage", "times", "velvet"];

type Job = { theme: string; lang: string; format: string; size: string };
const jobs: Job[] = [
  ...themeKeys.flatMap((theme) => ["gu", "hi", "en"].map((lang) => ({ theme, lang, format: "traditional", size: "a5" }))),
  ...ART.flatMap((theme) => [
    { theme, lang: "gu", format: "traditional", size: "a4" },
    { theme, lang: "gu", format: "traditional", size: "card" },
    { theme, lang: "gu", format: "full", size: "a5" },
    { theme, lang: "gu", format: "two", size: "a5" },
  ]),
];

describe.skipIf(!origin || !out)("kankotri PDFs", () => {
  it(`renders ${jobs.length} files`, async () => {
    mkdirSync(out!, { recursive: true });
    // PDF_ONLY="sage-gu-full-a5,peony-gu-full-a5" re-renders a few; PDF_PARALLEL lowers memory use.
    const only = process.env.PDF_ONLY?.split(",");
    const failed: string[] = [];
    const overflow: string[] = [];
    const queue = jobs.filter((j) => !only || only.includes(`${j.theme}-${j.lang}-${j.format}-${j.size}`));
    await Promise.all(
      Array.from({ length: Number(process.env.PDF_PARALLEL ?? 3) }, async () => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const name = `${job.theme}-${job.lang}-${job.format}-${job.size}`;
          const query = new URLSearchParams({ theme: job.theme, lang: job.lang, format: job.format, size: job.size, t: sign("kankotri:demo", process.env.TOKEN_SECRET!, 600) });
          try {
            const { pdf, overflowingPages } = await renderPdf(`${origin}/print/kankotri/demo?${query}`, ".k-inner", { artToken: process.env.PDF_NOART ? undefined : artToken() });
            writeFileSync(join(out!, `${name}.pdf`), pdf);
            if (overflowingPages.length) overflow.push(`${name}: ${overflowingPages.join(",")}`);
          } catch (e) {
            failed.push(`${name}: ${e instanceof Error ? e.message.slice(0, 200) : e}`);
          }
        }
      }),
    );
    writeFileSync(join(out!, only ? "_report-only.json" : "_report.json"), JSON.stringify({ total: only?.length ?? jobs.length, failed, overflow }, null, 1));
    expect(failed).toEqual([]);
  });
});
