import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "./framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import type { SiteLocale } from "../engine/types";
import { siteStrings } from "../engine/strings";
import { kankotriStrings } from "./strings";

/**
 * Gulbahar Kankotri (the shared "Elegant Floral" design). The cover is the website hero rebuilt for print: blush page
 * with the two soft blobs, the sage sprig in the top corner, "together with their families", the two names in script
 * with an italic "&", the leaf ornament and the date (sizes are `--k-u` units, see KankotriCoverProps). Inner pages are
 * the same blush page with a pale rounded sheet, the sprig in its corner, rose dots for the programme and the leaf ornament.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The website's `--w-accent-strong`: the accent mixed toward the text colour so small text stays readable. */
const STRONG = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";

/**
 * The page background of the website: three faint blooms laid over the whole (about 11 pages tall) site, so at the top
 * only the first one shows, as a pink glow along the left edge. Kept at the sample site's height (6369 px at 559 px
 * wide) so the first page is identical.
 */
const SITE_H = 6369;
const BLOOM = `radial-gradient(ellipse 40% ${u(SITE_H * 0.3)} at 10% ${u(SITE_H * 0.05)}, color-mix(in oklab, var(--w-accent) 18%, transparent), transparent 70%)`;

/** The sage sprig with its rose bud, drawn exactly as on the website. */
function Sprig({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden style={{ position: "absolute", color: "var(--w-accent2)", ...style }}>
      <path d="M150 10C110 25 80 60 65 110" fill="none" stroke="currentColor" strokeWidth="1" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={138 - i * 13} cy={18 + i * 15} rx="11" ry="4.5" transform={`rotate(${-38 + i * 9} ${138 - i * 13} ${18 + i * 15})`} fill="currentColor" opacity="0.5" />
      ))}
      <circle cx="66" cy="108" r="12" fill="var(--w-accent)" opacity="0.7" />
      <circle cx="66" cy="108" r="5" fill="var(--w-accent)" />
    </svg>
  );
}

/** The leaf ornament that closes the website's hero and opens its sections. */
function Leaf({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 20" aria-hidden style={{ display: "block", color: "var(--w-accent2)", ...style }}>
      <path d="M10 10h100" stroke="currentColor" strokeWidth="0.8" />
      {[30, 50, 70, 90].map((x, i) => (
        <ellipse key={x} cx={x} cy={i % 2 ? 6 : 14} rx="6" ry="2.5" fill="currentColor" opacity="0.6" transform={`rotate(${i % 2 ? -25 : 25} ${x} ${i % 2 ? 6 : 14})`} />
      ))}
    </svg>
  );
}

function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  const en = p.locale === "en";
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  const name: CSSProperties = { display: "block", fontFamily: "var(--w-font-script)", fontSize: u(84), fontWeight: 400, lineHeight: 0.95, overflowWrap: "anywhere" };
  return (
    <div style={{ ...fill, overflow: "hidden", background: `${BLOOM}, var(--w-bg)`, color: "var(--w-text)", fontFamily: "var(--w-font-body)", fontSize: u(16), lineHeight: 1.5 }}>
      <div style={{ position: "absolute", inset: "0 0 auto", height: "92%", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", padding: `0 ${u(24)}`, boxSizing: "border-box", textAlign: "center" }}>
        <div aria-hidden style={{ position: "absolute", top: u(-96), left: u(-96), width: u(320), height: u(320), borderRadius: "50%", background: "var(--w-accent)", opacity: 0.2, filter: `blur(${u(64)})` }} />
        <div aria-hidden style={{ position: "absolute", right: u(-112), bottom: 0, width: u(384), height: u(384), borderRadius: "50%", background: "var(--w-accent2)", opacity: 0.2, filter: `blur(${u(64)})` }} />
        <Sprig style={{ top: u(24), right: u(8), width: u(160) }} />
        <div style={{ position: "relative" }}>
          <p style={{ margin: 0, color: STRONG, fontSize: u(11.52), ...(en ? { letterSpacing: "0.22em", textTransform: "uppercase" } : { letterSpacing: "0.02em" }) }}>{t.withFamilies}</p>
          <div style={{ marginTop: u(40) }}>
            <span style={name}>{first}</span>
            <span style={{ display: "block", padding: `${u(8)} 0`, color: STRONG, fontFamily: "var(--w-font-display)", fontSize: u(24), fontStyle: "italic", lineHeight: u(32) }}>{t.and}</span>
            <span style={name}>{second}</span>
          </div>
          <Leaf style={{ margin: `${u(40)} auto 0`, width: u(112), height: u(16) }} />
          <p style={{ margin: `${u(20)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(20), lineHeight: 1.4 }}>{p.date}</p>
          {p.city && <p style={{ margin: 0, color: "var(--w-muted)", fontSize: u(14), lineHeight: 1.43 }}>{p.city}</p>}
        </div>
      </div>
    </div>
  );
}

/**
 * The blush page with its two soft blobs, and a pale rounded sheet with a fine rose hairline carrying the sprig in its
 * corner. Small text switches to the readable accent, labels to the website's tracked capitals.
 */
function Frame() {
  return (
    <div className="kg-frame" aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: `${BLOOM}, var(--w-bg)` }}>
      <style>{`
        .k-page:has(.kg-frame) .k-inner{inset:13% 12% 10%}
        .k-page:has(.kg-frame) .k-accent{color:${STRONG}}
        .k-page:has(.kg-frame) .k-rule{flex-shrink:0;margin:0.6em auto;height:0.25mm;width:24%;background:var(--w-accent2);opacity:.6}
        .k-root:lang(en) .k-page:has(.kg-frame) .k-accent:not(.k-display){text-transform:uppercase;letter-spacing:.22em;font-size:.72em!important}
        .k-root:lang(en) .k-page:has(.kg-frame) .k-accent.k-display{letter-spacing:.16em}
      `}</style>
      <div style={{ position: "absolute", top: u(-96), left: u(-96), width: u(320), height: u(320), borderRadius: "50%", background: "var(--w-accent)", opacity: 0.2, filter: `blur(${u(64)})` }} />
      <div style={{ position: "absolute", right: u(-112), bottom: u(-60), width: u(384), height: u(384), borderRadius: "50%", background: "var(--w-accent2)", opacity: 0.2, filter: `blur(${u(64)})` }} />
      <div style={{ position: "absolute", inset: "4.5mm", borderRadius: u(22), border: "0.25mm solid var(--w-line)", background: "rgb(255 255 255 / 0.72)" }} />
      <Sprig style={{ top: u(20), right: u(26), width: u(112) }} />
    </div>
  );
}

/** The card's language, recovered from the engine's invocation text (this style prints its own, localized, line instead). */
function localeOf(text: string): SiteLocale {
  return (["en", "gu", "hi"] as const).find((l) => kankotriStrings[l].invocation === text) ?? "en";
}

/** The leaf ornament and the website's "Together with their families" line. No religious invocation. */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  const locale = localeOf(text);
  return (
    <>
      <Leaf style={{ width: "7em", height: "1.1em", marginTop: "0.4em", flexShrink: 0 }} />
      <p
        className="k-accent"
        style={{ marginTop: "0.9em", fontSize: "0.82em", ...(locale === "en" ? { letterSpacing: "0.22em", textTransform: "uppercase" } : { letterSpacing: "0.02em" }) }}
      >
        {siteStrings(locale).withFamilies}
      </p>
    </>
  );
}

/** A rose dot, as on the website's festivities timeline. */
function Marker() {
  return <span style={{ display: "block", width: "0.55em", height: "0.55em", margin: "0.5em 0 0 0.3em", borderRadius: "50%", background: "var(--w-accent)" }} />;
}

/** The QR on a white rounded card with the rose hairline, like the website's cards. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "7%", border: "0.25mm solid var(--w-line)", borderRadius: "3.5mm", aspectRatio: "1 / 1", boxSizing: "border-box" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const gulbaharKankotri: KankotriStyle = {
  match: (c) => c.base === "gulbahar",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
};
