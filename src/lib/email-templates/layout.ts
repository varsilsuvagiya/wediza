/**
 * Shared layout and building blocks for Wediza admin emails.
 *
 * Email clients ignore most modern CSS, so everything here is table-based with inline styles,
 * 600px max width, no external CSS/JS and no web-font imports. Colours are the brand tokens from
 * src/app/globals.css converted from oklch to hex (email clients do not support oklch).
 *
 * The header logo is an inline (cid:) PNG attachment that sendEmail adds; see ./logo.ts.
 * Every helper escapes its text arguments. Pass raw values in; never pre-built HTML from user input.
 * This file has no "server-only" or "@/" imports so scripts/preview-emails.ts can run it under plain Node.
 */

import { LOGO_CID, LOGO_HEIGHT, LOGO_WIDTH } from "./logo";

export type BuiltEmail = { subject: string; html: string; text: string };

/** Brand colours (hex equivalents of the oklch CSS variables in globals.css). */
export const colors = {
  ivory: "#fbf6ee", // oklch(0.975 0.012 80)
  paper: "#fefcf7", // oklch(0.99 0.006 85)
  ink: "#1c1411", // oklch(0.2 0.015 40)
  inkMuted: "#675b54", // oklch(0.48 0.02 50) (--muted-foreground)
  kumkum: "#972527", // oklch(0.45 0.15 25)
  kumkumDeep: "#62141a", // oklch(0.33 0.11 22)
  gold: "#b99056", // oklch(0.68 0.09 75)
  goldSoft: "#e7d5b7", // oklch(0.88 0.045 80)
  hairline: "#dacfc3", // oklch(0.86 0.02 70)
  onKumkum: "#fcf8f1", // oklch(0.98 0.01 80) (--primary-foreground)
} as const;

export const fonts = {
  display: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
  body: "'Instrument Sans', Arial, Helvetica, sans-serif",
} as const;

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escape a value for HTML text or a double-quoted attribute. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

/** Escape and keep line breaks (for free-text messages). */
function escapeMultiline(value: unknown): string {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");
}

/** The public site URL, read the same way as src/lib/site.ts. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

/** Absolute admin URL for a path such as `/admin/logs`. */
export function adminUrl(path = "/admin"): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Only http(s) links are allowed in an href; anything else becomes "#". */
function safeHref(url: string): string {
  return /^https?:\/\//i.test(url) ? escapeHtml(url) : "#";
}

export function heading(text: string): string {
  return `<h1 style="margin:0 0 16px;font-family:${fonts.display};font-size:28px;line-height:1.2;font-weight:600;color:${colors.ink};">${escapeHtml(text)}</h1>`;
}

/** Smaller section heading (used inside the digest). */
export function subheading(text: string): string {
  return `<h2 style="margin:24px 0 8px;font-family:${fonts.display};font-size:20px;line-height:1.3;font-weight:600;color:${colors.kumkumDeep};">${escapeHtml(text)}</h2>`;
}

export function paragraph(text: string): string {
  return `<p style="margin:0 0 16px;font-family:${fonts.body};font-size:15px;line-height:1.6;color:${colors.ink};">${escapeMultiline(text)}</p>`;
}

/** A quoted block for a customer's own words (escaped, line breaks kept). */
export function quote(text: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;border-collapse:collapse;">
<tr><td style="border-left:3px solid ${colors.gold};background:${colors.ivory};padding:12px 16px;font-family:${fonts.body};font-size:15px;line-height:1.6;color:${colors.ink};">${escapeMultiline(text)}</td></tr>
</table>`;
}

export function bulletList(items: string[]): string {
  if (!items.length) return "";
  const rows = items
    .map(
      (item) =>
        `<tr><td valign="top" width="16" style="padding:0 0 6px;font-family:${fonts.body};font-size:15px;line-height:1.6;color:${colors.gold};">&#8226;</td><td style="padding:0 0 6px;font-family:${fonts.body};font-size:15px;line-height:1.6;color:${colors.ink};">${escapeHtml(item)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;border-collapse:collapse;">${rows}</table>`;
}

/** Label/value rows. Rows with an empty value are skipped. */
export function keyValueTable(rows: [label: string, value: string | number | null | undefined][]): string {
  const shown = rows.filter(([, v]) => v !== null && v !== undefined && String(v) !== "");
  if (!shown.length) return "";
  const body = shown
    .map(
      ([label, value], i) =>
        `<tr><td valign="top" width="38%" style="padding:10px 12px;${i ? `border-top:1px solid ${colors.hairline};` : ""}font-family:${fonts.body};font-size:13px;line-height:1.5;color:${colors.inkMuted};">${escapeHtml(label)}</td><td valign="top" style="padding:10px 12px;${i ? `border-top:1px solid ${colors.hairline};` : ""}font-family:${fonts.body};font-size:15px;line-height:1.5;color:${colors.ink};">${escapeMultiline(value)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-collapse:collapse;border:1px solid ${colors.hairline};background:${colors.ivory};">${body}</table>`;
}

/** Bulletproof button: a table cell with a background colour, so it renders without images or CSS support. */
export function button(label: string, url: string): string {
  const href = safeHref(url);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;border-collapse:separate;">
<tr><td align="center" bgcolor="${colors.kumkum}" style="border-radius:4px;background:${colors.kumkum};">
<a href="${href}" target="_blank" rel="noopener" style="display:inline-block;padding:12px 24px;font-family:${fonts.body};font-size:15px;font-weight:600;line-height:1.2;color:${colors.onKumkum};text-decoration:none;border-radius:4px;border:1px solid ${colors.kumkumDeep};">${escapeHtml(label)}</a>
</td></tr>
</table>`;
}

export function divider(): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;border-collapse:collapse;"><tr><td height="1" style="height:1px;line-height:1px;font-size:1px;background:${colors.goldSoft};">&nbsp;</td></tr></table>`;
}

/** Small muted text, e.g. a fallback link or a hint. */
export function note(text: string): string {
  return `<p style="margin:0 0 12px;font-family:${fonts.body};font-size:13px;line-height:1.5;color:${colors.inkMuted};">${escapeMultiline(text)}</p>`;
}

/**
 * Wrap body blocks (built with the helpers above) in the branded page.
 * `preheader` is the hidden inbox preview line.
 */
export function layout({ title, preheader, body }: { title: string; preheader?: string; body: string[] }): string {
  const business = process.env.BUSINESS_NAME || "Wediza";
  const admin = adminUrl("/admin");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${colors.ivory};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${colors.ivory};opacity:0;">${escapeHtml(preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.ivory}" style="background:${colors.ivory};border-collapse:collapse;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;border-collapse:collapse;">
<tr><td align="center" style="padding:8px 24px 16px;">
<a href="${safeHref(admin)}" target="_blank" rel="noopener" style="text-decoration:none;"><img src="cid:${LOGO_CID}" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}" alt="Wediza" style="display:block;width:${LOGO_WIDTH}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;font-family:${fonts.display};font-size:30px;font-weight:600;line-height:${LOGO_HEIGHT}px;color:${colors.kumkum};"></a>
</td></tr>
<tr><td style="padding:0 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td height="1" style="height:1px;line-height:1px;font-size:1px;background:${colors.gold};">&nbsp;</td></tr></table></td></tr>
<tr><td style="padding:24px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.paper}" style="background:${colors.paper};border:1px solid ${colors.hairline};border-radius:6px;border-collapse:separate;">
<tr><td style="padding:28px 28px 12px;">
${body.filter(Boolean).join("\n")}
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:20px 24px 8px;font-family:${fonts.body};font-size:12px;line-height:1.6;color:${colors.inkMuted};">
${escapeHtml(business)} &middot; <a href="${safeHref(admin)}" target="_blank" rel="noopener" style="color:${colors.inkMuted};text-decoration:underline;">Open admin</a><br>
This is an automatic notification for the studio admin.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
