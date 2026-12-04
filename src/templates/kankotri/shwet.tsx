import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "./framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { siteStrings } from "../engine/strings";

/**
 * Shwet Kankotri (the shared "Modern Minimal" design). The cover is the website hero rebuilt for print: ivory page,
 * city and year in the corners, a hairline, the date as huge Bodoni numerals with a terracotta full stop, and the names
 * in medium sans at the foot (sizes are `--k-u` units, see KankotriCoverProps). Inner pages keep the editorial grid:
 * left-aligned, hairlines top and bottom, Bodoni headings, small sans labels, and the couple's initials as "D.K".
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The website's `--w-accent-strong`: the accent mixed toward the text colour so small text stays readable. */
const STRONG = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";

function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const [y, m, d] = (p.isoDate ?? "").split("-");
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        padding: `${u(32)} ${u(24)}`,
        boxSizing: "border-box",
        background: "var(--w-bg)",
        color: "var(--w-text)",
        fontFamily: "var(--w-font-body)",
        fontSize: u(16),
        lineHeight: 1.5,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: u(12), lineHeight: u(16) }}>
        <span>{p.city}</span>
        <span>{y}</span>
      </div>
      <div style={{ marginTop: "calc(var(--k-h) * 0.14)", height: u(1), background: "var(--w-text)" }} />
      {d && (
        <p aria-hidden style={{ margin: `${u(16)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(159.874), fontWeight: 400, letterSpacing: "-0.025em", lineHeight: 0.8 }}>
          {d}
          <span style={{ color: STRONG }}>.</span>
          {m}
        </p>
      )}
      <div style={{ marginTop: "auto", paddingTop: u(48), display: "grid", gap: u(24) }}>
        <h1 style={{ margin: 0, fontSize: u(36.894), fontWeight: 500, lineHeight: 1.05 }}>
          {first}
          <br />
          <span style={{ color: "var(--w-muted)" }}>
            {t.and} {second}
          </span>
        </h1>
        <p style={{ margin: 0, color: "var(--w-muted)", fontSize: u(14), lineHeight: u(20) }}>{p.date}</p>
      </div>
    </div>
  );
}

/** First visible letter of a name (grapheme-safe for Latin, Gujarati and Devanagari). */
function initial(s: string): string {
  const v = s.trim();
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(v)][0]?.segment ?? "";
  return Array.from(v)[0] ?? "";
}

/**
 * Ivory paper with a hairline above and below the text block and a small terracotta mark, like the website's section
 * rules. The text is left-aligned (the editorial grid); names use the sans, headings the Bodoni.
 */
function Frame() {
  return (
    <div className="ks-frame" aria-hidden style={{ position: "absolute", inset: 0, background: "var(--w-bg)" }}>
      <style>{`
        .k-page:has(.ks-frame) .k-inner{inset:12.5% 10% 10.5%;align-items:flex-start;text-align:left}
        .k-page:has(.ks-frame) .k-rule{flex-shrink:0;margin:0.5em 0;width:100%;height:0.25mm;background:var(--w-text);opacity:1}
        .k-page:has(.ks-frame) .k-accent{color:${STRONG}}
        .k-page:has(.ks-frame) .k-accent.k-display{color:var(--w-text)}
        .k-page:has(.ks-frame) .ks-name{font-family:var(--w-font-body);font-size:2.05em!important;font-weight:500;line-height:1.05}
        .k-page:has(.ks-frame) .k-events td.k-when{color:var(--w-muted)}
      `}</style>
      <div style={{ position: "absolute", left: "10%", right: "10%", top: "8%", height: "0.25mm", background: "var(--w-text)" }} />
      <div style={{ position: "absolute", left: "10%", right: "10%", bottom: "6.5%", height: "0.25mm", background: "var(--w-text)" }} />
      <div style={{ position: "absolute", left: "10%", top: "8%", width: "1.6mm", height: "1.6mm", borderRadius: "50%", background: "var(--w-accent)", transform: "translateY(-50%)" }} />
    </div>
  );
}

/** The couple's initials set like the website's date, with the terracotta full stop. No religious invocation. */
function Invocation({ groom, bride }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <p aria-hidden style={{ margin: 0, fontFamily: "var(--w-font-display)", fontSize: "2.6em", fontWeight: 400, letterSpacing: "-0.025em", lineHeight: 0.9 }}>
        {initial(groom)}
        <span style={{ color: STRONG }}>.</span>
        {initial(bride)}
      </p>
      <div style={{ width: "100%", height: "0.25mm", background: "var(--w-text)", margin: "0.5em 0 0.2em", flexShrink: 0 }} />
    </>
  );
}

/** The QR in a square hairline frame on a white quiet zone (the website has no rounded corners). */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "6%", border: "0.25mm solid var(--w-text)", aspectRatio: "1 / 1", boxSizing: "border-box" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const shwetKankotri: KankotriStyle = {
  match: (c) => c.base === "shwet",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, left: true, nameFont: "display" }),
  Frame,
  Invocation,
  Qr,
  nameClass: "ks-name",
};
