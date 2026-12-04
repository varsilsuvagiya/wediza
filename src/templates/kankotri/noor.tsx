import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "./framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { siteStrings } from "../engine/strings";

/**
 * Noor Kankotri (the shared "Luxury Cinematic" design). The cover is the website hero rebuilt for print: a black
 * letterbox band, the champagne glow with the couple's monogram ring (or the cover photo), and the title card below it:
 * "Save the date", the names in Italiana and the date (sizes are `--k-u` units, see KankotriCoverProps). Inner pages
 * keep the cinematic frame: midnight page between black letterbox bands, champagne hairlines and the monogram ring.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** The letterbox bands: 9% of the page height (the website's `9vh`). */
const BAND = "calc(var(--k-h) * 0.09)";

/** The website's `--w-accent-strong`: the accent mixed toward the text colour so small text stays readable. */
const STRONG = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";

/** First character of a name, as the website's monogram takes it. */
const first = (s: string) => Array.from(s.trim())[0] ?? "";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  const en = p.locale === "en";
  const [one, two] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: "#000",
        color: "var(--w-text)",
        fontFamily: "var(--w-font-body)",
        fontSize: u(16),
        lineHeight: 1.5,
        textAlign: "center",
      }}
    >
      <div style={{ height: BAND, flex: "none", background: "#000" }} />
      <div style={{ position: "relative", flex: 1 }}>
        {p.photo ? (
          <img src={p.photo} alt="" style={{ ...fill, objectFit: "cover", opacity: 0.7 }} />
        ) : (
          <div
            aria-hidden
            style={{
              ...fill,
              background: "radial-gradient(ellipse at 50% 30%, color-mix(in oklab, var(--w-accent) 35%, transparent), transparent 60%), linear-gradient(180deg, color-mix(in oklab, var(--w-accent) 18%, #000) 0%, var(--w-bg) 100%)",
            }}
          />
        )}
        <div aria-hidden style={{ ...fill, background: "linear-gradient(to top in oklab, var(--w-bg) 0%, transparent 50%, transparent 100%)" }} />
        {!p.photo && (
          <div
            aria-hidden
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: u(112),
              height: u(112),
              transform: "translate(-50%, -50%)",
              display: "grid",
              placeItems: "center",
              boxSizing: "border-box",
              border: `${u(1)} solid var(--w-accent)`,
              borderRadius: "50%",
              color: STRONG,
              fontFamily: "var(--w-font-display)",
              fontSize: u(30),
              lineHeight: 1.2,
            }}
          >
            <span>
              {first(one)}
              <span style={{ margin: `0 ${u(4)}`, fontSize: "0.6em", opacity: 0.7 }}>·</span>
              {first(two)}
            </span>
          </div>
        )}
      </div>
      <div style={{ flex: "none", background: "var(--w-bg)", padding: `${u(32)} ${u(24)} ${BAND}` }}>
        <p style={{ margin: 0, color: STRONG, fontSize: u(11.52), lineHeight: 1.5, ...(en ? { letterSpacing: "0.22em", textTransform: "uppercase" } : { letterSpacing: "0.02em" }) }}>{t.saveTheDate}</p>
        <h1 style={{ margin: `${u(16)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(57.8565), fontWeight: 400, lineHeight: 1.05 }}>
          {one} <span style={{ color: STRONG }}>{t.and}</span> {two}
        </h1>
        <p style={{ margin: `${u(16)} 0 0`, color: "var(--w-muted)", fontSize: u(14), lineHeight: u(20) }}>{p.city ? `${p.date} · ${p.city}` : p.date}</p>
      </div>
    </div>
  );
}

/**
 * Midnight page between two black letterbox bands, with a faint champagne glow at the top and a champagne hairline on
 * each band's inner edge. Labels become the website's tracked capitals.
 */
function Frame() {
  const band: CSSProperties = { position: "absolute", left: 0, right: 0, height: "6.5%", background: "#000" };
  const hair = "0.2mm solid color-mix(in oklab, var(--w-accent) 55%, transparent)";
  return (
    <div className="kn-frame" aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 22%, color-mix(in oklab, var(--w-accent) 16%, transparent), transparent 60%), var(--w-bg)" }}>
      <style>{`
        .k-page:has(.kn-frame) .k-inner{inset:11% 11% 10%}
        .k-page:has(.kn-frame) .k-rule{flex-shrink:0;margin:0.6em auto;width:18%;height:0.2mm;opacity:.7}
        .k-root:lang(en) .k-page:has(.kn-frame) .k-accent:not(.k-display){text-transform:uppercase;letter-spacing:.22em;font-size:.72em!important}
        .k-root:lang(en) .k-page:has(.kn-frame) .k-accent.k-display{letter-spacing:.14em}
      `}</style>
      <div style={{ ...band, top: 0, borderBottom: hair }} />
      <div style={{ ...band, bottom: 0, borderTop: hair }} />
    </div>
  );
}

/** The couple's monogram ring, as in the website's hero and footer. No religious invocation. */
function Invocation({ groom, bride }: { text: string; groom: string; bride: string }) {
  return (
    <div
      aria-hidden
      style={{
        display: "grid",
        placeItems: "center",
        width: "3.1em",
        height: "3.1em",
        flexShrink: 0,
        boxSizing: "border-box",
        marginBottom: "0.4em",
        border: "0.25mm solid var(--w-accent)",
        borderRadius: "50%",
        color: STRONG,
        fontFamily: "var(--w-font-display)",
        fontSize: "1em",
        lineHeight: 1.2,
      }}
    >
      <span style={{ fontSize: "1em" }}>
        {first(groom)}
        <span style={{ margin: "0 0.12em", fontSize: "0.6em", opacity: 0.7 }}>·</span>
        {first(bride)}
      </span>
    </div>
  );
}

/** The QR on a white quiet zone, ringed by a champagne hairline (the website's cards are square with hairline borders). */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "6%", outline: "0.25mm solid var(--w-accent)", outlineOffset: "0.7mm", aspectRatio: "1 / 1", boxSizing: "border-box" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const noorKankotri: KankotriStyle = {
  match: (c) => c.base === "noor",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Qr,
  nameClass: "k-display",
};
