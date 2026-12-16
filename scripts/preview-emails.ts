/**
 * Writes every admin email template, filled with sample data, to .email-preview/*.html (gitignored)
 * so you can open them in a browser. Plain-text versions are written next to them as .txt.
 *
 *   npm run email:preview   (Node 22.18+ runs TypeScript directly)
 *
 * The templates use extensionless relative imports (bundler style); the hook below lets Node resolve them.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (e) {
      if (/^\.{1,2}\//.test(specifier) && !/\.[cm]?[jt]s$/.test(specifier)) return next(`${specifier}.ts`, context);
      throw e;
    }
  },
});

process.env.NEXT_PUBLIC_SITE_URL ??= "https://wediza.vercel.app";

const t = await import("../src/lib/email-templates/index");
const { LOGO_CID, LOGO_PNG_BASE64 } = await import("../src/lib/email-templates/logo");
// Browsers cannot resolve cid: (the inline attachment), so swap in the same PNG as a data URI.
const withLogo = (html: string) => html.replaceAll(`cid:${LOGO_CID}`, `data:image/png;base64,${LOGO_PNG_BASE64}`);

const samples = {
  "inquiry-submitted": t.buildInquirySubmitted({ formId: "8c1f0a2e", customerName: "Asha Patel", couple: "Raj & Asha", weddingDate: "2027-02-14", city: "Ahmedabad" }),
  "preview-response-changes": t.buildPreviewResponse({
    kind: "changes_requested",
    weddingId: "3f6b1c9d",
    number: 2,
    name: "Asha Patel",
    section: "events",
    message: "Please make the haldi time 10:30 am.\nAlso use the second family photo. <b>Thanks!</b>",
  }),
  "preview-response-approved": t.buildPreviewResponse({ kind: "approved", weddingId: "3f6b1c9d", number: 3, name: "Asha Patel", approvedAt: "16/12/2026, 10:42:05 am" }),
  "payment-received": t.buildPaymentReceived({ amount: "₹12,500", purpose: "advance", weddingId: "3f6b1c9d" }),
  "daily-digest": t.buildDailyDigest({
    today: "2026-12-16",
    lines: [
      "Websites expiring soon:",
      "• Raj & Asha (/w/raj-asha) expires in 3 days",
      "",
      "Weddings this week:",
      "• Karan & Meera: in 2 days",
      "• Dev & Nisha: today",
      "",
      "Payment links expiring:",
      "• Raj & Asha: ₹12,500 link expires today",
      "",
    ],
  }),
  "error-spike": t.buildErrorSpike({
    errors: 37,
    threshold: 20,
    top: [
      { event: "email.send_failed", n: 21 },
      { event: "db.notification_insert_failed", n: 9 },
      { event: "pdf.render_failed", n: 7 },
    ],
  }),
};

const dir = join(process.cwd(), ".email-preview");
mkdirSync(dir, { recursive: true });
for (const [name, email] of Object.entries(samples)) {
  writeFileSync(join(dir, `${name}.html`), withLogo(email.html));
  writeFileSync(join(dir, `${name}.txt`), `Subject: ${email.subject}\n\n${email.text}\n`);
  console.log(`.email-preview/${name}.html  (${email.subject})`);
}
