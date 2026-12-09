import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { siteStrings } from "../../engine/strings";
import { cathedralStrings, initial } from "./strings";
import { cathedralTraditional } from "./traditional";

/**
 * Cathedral Kankotri. The cover is the website hero rebuilt for print: black page, the family blessing, the tracked
 * "together with their families" line, the two names in script with a hairline "and" between them, and the request
 * line (sizes are `--k-u` units, see KankotriCoverProps). With a cover photo it sits behind the same black shade, in
 * black and white as on the website. Inner pages are the website's paper sections: white, black hairlines, the gold
 * wax seal of the opening envelope (with the sprig of baby's breath) as the header, names in tracked Playfair capitals.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

const SEAL = "/templates/cathedral/seal.webp";
const SPRIG = "/templates/cathedral/flowers.webp";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const s = cathedralStrings[p.locale];
  const t = siteStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const en = p.locale === "en";
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#020202",
        color: "#fff",
        fontFamily: "var(--w-font-body)",
        fontSize: u(16),
        lineHeight: 1.5,
      }}
    >
      {/* the hero backdrop: the photograph in black and white, or the plain black glow, under the shade */}
      <div style={fill} aria-hidden>
        {p.photo ? (
          <img src={p.photo} alt="" style={{ ...fill, objectFit: "cover", filter: "grayscale(1)" }} />
        ) : (
          <div style={{ ...fill, background: "radial-gradient(ellipse at 50% 28%, #2b2b2b 0%, #0a0a0a 62%, #000 100%)" }} />
        )}
        <div style={{ ...fill, background: "linear-gradient(to bottom, rgb(0 0 0 / 0.6), rgb(0 0 0 / 0.3), rgb(0 0 0 / 0.8))" }} />
      </div>
      <div style={{ position: "relative", zIndex: 1, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: `0 ${u(24)}`, textAlign: "center" }}>
        {p.blessing && (
          <p style={{ margin: `0 0 ${u(48)}`, color: "rgb(255 255 255 / 0.9)", fontFamily: "var(--w-font-display)", fontSize: u(20.8), fontWeight: 300, lineHeight: 1.7, whiteSpace: "pre-line" }}>{p.blessing}</p>
        )}
        <p style={{ margin: 0, color: "rgb(255 255 255 / 0.8)", fontSize: u(10.4), lineHeight: 1.6, ...(en ? { letterSpacing: "0.5em", textTransform: "uppercase" } : null) }}>{t.withFamilies}</p>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: u(36) }}>
          <span style={{ fontFamily: "var(--w-font-script)", fontSize: u(83.85), fontWeight: 400, lineHeight: 1.05, overflowWrap: "anywhere" }}>{first}</span>
          <span style={{ display: "flex", alignItems: "center", gap: u(16), margin: `${u(24)} 0` }} aria-hidden>
            <i style={{ width: u(64), height: 1, background: "rgb(255 255 255 / 0.6)" }} />
            <em style={{ fontFamily: "var(--w-font-display)", fontSize: u(14.4), fontStyle: "italic", letterSpacing: "0.1em", lineHeight: 1.5 }}>{s.and}</em>
            <i style={{ width: u(64), height: 1, background: "rgb(255 255 255 / 0.6)" }} />
          </span>
          <span style={{ fontFamily: "var(--w-font-script)", fontSize: u(83.85), fontWeight: 400, lineHeight: 1.05, overflowWrap: "anywhere" }}>{second}</span>
        </div>
        <p style={{ maxWidth: u(768), margin: `${u(48)} 0 0`, color: "rgb(255 255 255 / 0.7)", fontSize: u(11.2), lineHeight: 1.9, ...(en ? { letterSpacing: "0.35em", textTransform: "uppercase" } : null) }}>{s.request}</p>
      </div>
    </div>
  );
}

/** White paper with two black hairlines, and the page styles that make the engine's blocks read like the website's sections. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "#fff" }}>
      <style>{`
        .k-inner{inset:9% 11% 9%}
        .k-rule{flex-shrink:0;margin:0.6em auto;width:16%;height:0.2mm;background:#020202;opacity:.3}
        .kc-name{font-family:var(--w-font-display);font-size:2.05em!important;font-weight:400;line-height:1.2}
        .k-root:lang(en) .kc-name{text-transform:uppercase;letter-spacing:.06em}
        .k-root:lang(en) .k-accent.k-display{letter-spacing:.14em}
        .k-root:lang(en) .k-accent:not(.k-display){color:var(--w-muted);font-size:.74em!important;letter-spacing:.22em;text-transform:uppercase}
      `}</style>
      <div style={{ position: "absolute", inset: "5mm", border: "0.25mm solid #020202" }} />
      <div style={{ position: "absolute", inset: "6.2mm", border: "0.15mm solid #dedede" }} />
    </div>
  );
}

/** The gold wax seal pressed with the couple's initials, with the baby's-breath sprig behind it as on the envelope. */
function Invocation({ groom, bride }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ position: "relative", width: "2.8em", height: "2.8em", marginTop: "2.3em", marginBottom: "0.4em", flexShrink: 0 }} aria-hidden>
      <img src={SPRIG} alt="" style={{ position: "absolute", bottom: "46%", left: "50%", width: "104%", height: "auto", maxWidth: "none", transform: "translateX(-50%) rotate(-2deg)", transformOrigin: "bottom center" }} />
      <img src={SEAL} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      <span
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 5% 2% 0",
          color: "#6e4d0f",
          fontFamily: "var(--w-font-script)",
          fontSize: "0.84em",
          lineHeight: 1,
          textShadow: "0 0.1mm 0 rgb(255 236 170 / 0.75), 0 -0.1mm 0.1mm rgb(70 42 4 / 0.55)",
        }}
      >
        <span style={{ transform: "translate(0.05em,-0.06em)" }}>{initial(groom)}</span>
        <span style={{ marginLeft: "-0.1em", transform: "translate(0,0.08em)" }}>{initial(bride)}</span>
      </span>
    </div>
  );
}

/** A black-framed QR with a white quiet zone, square corners as everywhere in Cathedral. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "6%", border: "0.25mm solid #020202", aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const cathedralKankotri: KankotriStyle = {
  match: (c) => c.base === "cathedral" || c.sections.find((s) => s.key === "hero")?.variant === "cathedral",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "display" }),
  Frame,
  Invocation,
  Qr,
  nameClass: "kc-name",
  Traditional: cathedralTraditional,
};
