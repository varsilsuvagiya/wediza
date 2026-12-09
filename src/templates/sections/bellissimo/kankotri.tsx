import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import type { SiteLocale } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import { bellissimoStrings } from "./strings";
import { bellissimoTraditional } from "./traditional";

/**
 * Bellissimo Kankotri. The cover is the website hero rebuilt for print: deep navy with the faint floral linework, the
 * family blessing, "The Wedding Invitation Of", the names in script with a gold heart between them, the diamond divider
 * and the date between two fading gold lines (sizes are `--k-u` units, see KankotriCoverProps). Inner pages are the
 * website's invitation section: lilac paper, gold-foil bars and a foil frame with notched corners, navy ink, the rings.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

const ART = "/templates/bellissimo";
const FOIL = "linear-gradient(90deg,#bf953f,#fcf6ba,#b38728,#fbf5b7,#aa771c)";
const FOIL_DIAG = "linear-gradient(135deg,#bf953f,#fcf6ba,#b38728,#fbf5b7,#aa771c)";
const FOIL_V = "linear-gradient(180deg,#bf953f,#fcf6ba,#b38728,#fbf5b7,#aa771c)";
const INK = "#112a46";
const GOLD_SOFT = "color-mix(in oklab, var(--w-accent) 38%, white)";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const s = bellissimoStrings[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const en = p.locale === "en";
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  const name: CSSProperties = { color: "var(--w-text)", fontFamily: "var(--w-font-script)", fontSize: u(72.67), fontWeight: 400, lineHeight: 1.2, overflowWrap: "anywhere" };
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${u(24)}`,
        boxSizing: "border-box",
        background: "var(--w-bg)",
        color: "var(--w-text)",
        fontFamily: "var(--w-font-body)",
        fontSize: u(16),
        lineHeight: 1.5,
        textAlign: "center",
      }}
    >
      <div aria-hidden style={{ ...fill, background: `url(${ART}/floral.webp) center / cover`, opacity: 0.09 }} />
      <div style={{ position: "relative", zIndex: 2, width: "100%" }}>
        {p.blessing && (
          <p style={{ margin: 0, color: "var(--w-text)", fontFamily: "var(--w-font-display)", fontSize: u(16.8), fontStyle: "italic", lineHeight: 1.55, whiteSpace: "pre-line" }}>{p.blessing}</p>
        )}
        <p style={{ margin: `${u(32)} 0 0`, color: "var(--w-accent)", fontSize: u(12.8), fontWeight: 400, lineHeight: 1.6, opacity: 0.75, ...(en ? { letterSpacing: "0.3em", textTransform: "uppercase" } : null) }}>{s.weddingOf}</p>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: u(20) }}>
          <span style={name}>{first}</span>
          <span aria-hidden style={{ margin: `${u(9.6)} 0`, color: "var(--w-accent)", fontFamily: "var(--w-font-display)", fontSize: u(28.8), lineHeight: 1 }}>
            ♡
          </span>
          <span style={name}>{second}</span>
        </div>
        <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u(16), maxWidth: u(180), margin: `${u(32)} auto 0` }}>
          <i style={{ flex: 1, height: u(1), background: "linear-gradient(90deg, transparent, var(--w-accent), transparent)" }} />
          <span style={{ width: u(6), height: u(6), background: "var(--w-accent)", transform: "rotate(45deg)" }} />
          <i style={{ flex: 1, height: u(1), background: "linear-gradient(90deg, transparent, var(--w-accent), transparent)" }} />
        </div>
        {p.date && (
          <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u(20), margin: `${u(24)} 0 0`, color: GOLD_SOFT, fontFamily: "var(--w-font-display)", fontSize: u(24.8), letterSpacing: "0.05em", lineHeight: 1.5 }}>
            <span aria-hidden style={{ flex: "none", width: u(40), height: u(1), background: "linear-gradient(270deg, var(--w-accent), transparent)" }} />
            {p.date}
            <span aria-hidden style={{ flex: "none", width: u(40), height: u(1), background: "linear-gradient(90deg, var(--w-accent), transparent)" }} />
          </p>
        )}
        {p.city && <p style={{ margin: `${u(12)} 0 0`, color: "color-mix(in oklab, var(--w-text) 80%, transparent)", fontSize: u(15.2), fontWeight: 300, lineHeight: 1.7, letterSpacing: "0.02em" }}>{p.city}</p>}
      </div>
    </div>
  );
}

/**
 * Lilac paper, the gold-foil bars along the top and bottom edges and the foil frame with notched corners of the
 * website's invitation section. Navy ink replaces the dark theme's light text on every page that has this frame.
 */
function Frame() {
  const line: CSSProperties = { position: "absolute" };
  const ring: CSSProperties = { position: "absolute", width: u(48), height: u(48), border: `${u(1.5)} solid #b38728`, borderRadius: "50%", boxSizing: "border-box" };
  return (
    <div className="kb-frame" aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#d4c9ec 0%,#f5f1fd 100%)" }}>
      <style>{`
        .k-page:has(.kb-frame){--w-text:${INK};--w-muted:color-mix(in oklab, ${INK} 78%, #f5f1fd);--w-accent:${INK};--w-accent2:#b38728;--w-line:rgb(17 42 70 / .2);--w-surface:#f5f1fd;color:${INK}}
        .k-page:has(.kb-frame) .k-inner{inset:9.5% 11% 9%}
        .k-page:has(.kb-frame) .k-display{font-weight:600}
        .k-page:has(.kb-frame) .k-rule{flex-shrink:0;margin:0.6em auto;width:22%;height:0.3mm;opacity:1;background:${FOIL}}
        .k-root:lang(en) .k-page:has(.kb-frame) .k-accent:not(.k-display){font-weight:600;letter-spacing:.2em;text-transform:uppercase;font-size:.72em!important}
        .k-root:lang(en) .k-page:has(.kb-frame) .k-accent.k-display{letter-spacing:.2em}
      `}</style>
      <span style={{ ...line, inset: "0 0 auto", height: u(2.5), background: FOIL }} />
      <span style={{ ...line, inset: "auto 0 0", height: u(2.5), background: FOIL }} />
      <div style={{ position: "absolute", inset: u(24), overflow: "hidden" }}>
        <i style={{ ...line, top: 0, left: u(24), right: u(24), height: u(1.5), background: FOIL }} />
        <i style={{ ...line, bottom: 0, left: u(24), right: u(24), height: u(1.5), background: FOIL }} />
        <i style={{ ...line, left: 0, top: u(24), bottom: u(24), width: u(1.5), background: FOIL_V }} />
        <i style={{ ...line, right: 0, top: u(24), bottom: u(24), width: u(1.5), background: FOIL_V }} />
        <i style={{ ...ring, top: u(-24), left: u(-24) }} />
        <i style={{ ...ring, top: u(-24), right: u(-24) }} />
        <i style={{ ...ring, bottom: u(-24), left: u(-24) }} />
        <i style={{ ...ring, bottom: u(-24), right: u(-24) }} />
      </div>
    </div>
  );
}

/** The card's language, recovered from the engine's invocation text (this style prints its own, localized, line instead). */
function localeOf(text: string): SiteLocale {
  return (["en", "gu", "hi"] as const).find((l) => kankotriStrings[l].invocation === text) ?? "en";
}

/** The two rings, then the website's "With joyful hearts, we cordially invite you ..." line. No religious invocation. */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  const s = bellissimoStrings[localeOf(text)];
  return (
    <>
      <img src={`${ART}/rings.webp`} alt="" style={{ width: "5em", height: "auto", display: "block", marginTop: "0.2em", flexShrink: 0 }} />
      <p style={{ marginTop: "0.5em", maxWidth: "88%", color: INK, fontFamily: "var(--w-font-display)", fontSize: "1.05em", lineHeight: 1.45 }}>{s.joyfulInvite}</p>
    </>
  );
}

/** A small gold-foil dot, like the one on the website's schedule. */
function Marker() {
  return <span style={{ display: "block", width: "0.5em", height: "0.5em", margin: "0.5em 0 0 0.3em", borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fcf6ba, #b38728 70%)" }} />;
}

/** The QR in a gold-foil frame (as the website frames photos), on a white quiet zone. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div style={{ padding: "3.2%", background: FOIL_DIAG, borderRadius: "1.4mm", aspectRatio: "1 / 1", boxSizing: "border-box" }}>
        <div className="k-qr" style={{ background: "#fff", padding: "6%", borderRadius: "0.8mm", width: "100%", height: "100%", boxSizing: "border-box" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </>
  );
}

export const bellissimoKankotri: KankotriStyle = {
  match: (c) => c.base === "bellissimo" || c.sections.find((s) => s.key === "hero")?.variant === "bellissimo",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: bellissimoTraditional,
};
