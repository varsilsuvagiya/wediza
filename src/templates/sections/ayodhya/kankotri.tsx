import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateText } from "../dsi/format";
import { AYODHYA_ART } from "./art";
import { ayodhyaPages } from "./kankotri-pages";
import { ayodhyaTraditional } from "./traditional";
import { ayodhyaCopy } from "./strings";

/**
 * Ayodhya Kankotri. The cover is the website hero rebuilt for print: the dusk sky with the names above the painted
 * Ram Mandir, under the swaying marigold toran (frozen), in the same fonts, colours and positions (sizes are `--k-u`
 * units, see KankotriCoverProps). The inner pages hang the same toran over a sandstone-patterned page, with a gold rule
 * at the foot. The header is a diya over "॥ श्री राम ॥" (what the website prints), not Ganesh.
 */

const A = AYODHYA_ART;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const F_D = `"PL Cormorant Garamond", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_S = `"PL Tangerine", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_K = `"PL Cinzel", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
/** The website sets "॥ श्री राम ॥" (and Devanagari verses) in Tiro Devanagari. */
const F_H = `"PL Tiro Devanagari Hindi", var(--wf-noto-serif-devanagari), serif`;
const VERMILION = "#B3261E";
const MAROON = "#7A1F1A";
const GOLD = "#B07A22";
const BRIGHT_GOLD = "#D9A441";
const INK = "#3A1E12";
const PAPER = "255,246,236";

/** The hero's twinkling stars (frozen at the first frame): radius px, x %, y %, colour. */
const STARS = (
  [
    [1.6, 8, 34, "#fff"],
    [1.2, 22, 58, "#ffe9c2"],
    [1.8, 36, 28, "#fff"],
    [1.2, 64, 40, "#fff"],
    [1.6, 78, 26, "#ffe9c2"],
    [1.3, 91, 52, "#fff"],
    [1.1, 50, 18, "#fff"],
    [1.4, 14, 72, "#fff"],
    [1.2, 86, 74, "#ffe9c2"],
  ] as const
)
  .map(([r, x, y, col]) => `radial-gradient(${u(r)} ${u(r)} at ${x}% ${y}%,${col},transparent)`)
  .join(",");

/** The marigold toran, drawn once the same way on the cover and on every inner page. */
function Toran() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        top: u(-4),
        left: "-2%",
        right: "-2%",
        height: u(92),
        zIndex: 3,
        background: `url(${A}/toran.webp) repeat-x 50% 0 / auto 100%`,
        filter: `drop-shadow(0 ${u(8)} ${u(8)} rgba(0,0,0,.25))`,
      }}
    />
  );
}

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = ayodhyaCopy[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  const glow = `0 ${u(1)} ${u(10)} rgba(16,22,60,.9),0 0 ${u(2)} rgba(16,22,60,.8)`;
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        // The website's hero is 1062 px tall at this width; the page shows its top 794 px.
        background: `linear-gradient(180deg,#10163C 0%,#1B2458 32%,#33306A 60%,#5E3A58 100%) 0 0 / 100% ${u(1062.5)} no-repeat`,
        color: INK,
        fontFamily: F_D,
        fontSize: u(18),
        lineHeight: 1.65,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(637.5), zIndex: 0, opacity: 0.8, backgroundImage: STARS }} />
      <div style={{ order: 1, flexShrink: 0, position: "relative", zIndex: 4, width: "100%", display: "flex", justifyContent: "center", padding: `${u(104)} ${u(16)} 0` }}>
        <div style={{ position: "relative", width: vw(94), textAlign: "center", color: "#FFF1DC" }}>
          <small style={{ display: "block", fontFamily: F_H, fontWeight: 400, fontSize: u(17), color: "#FFC861", margin: `0 0 ${u(4)}`, textShadow: `0 0 ${u(14)} rgba(255,180,80,.7)` }}>{c.heroBlessing}</small>
          <small style={{ display: "block", margin: 0, fontFamily: F_K, fontWeight: 500, fontSize: u(11), color: "#F2C46B", letterSpacing: "0.28em", textTransform: "uppercase" }}>{c.heroKicker}</small>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              columnGap: "0.18em",
              fontFamily: F_S,
              fontWeight: 700,
              fontSize: u(56),
              lineHeight: 1,
              color: "#FFE7B8",
              textShadow: `0 0 ${u(26)} rgba(255,190,90,.5),0 ${u(2)} ${u(8)} rgba(0,0,0,.45)`,
              marginTop: u(4),
            }}
          >
            <span>{first}</span>
            <i style={{ fontFamily: F_D, fontStyle: "italic", fontWeight: 500, fontSize: "0.28em", color: "#F2C46B", margin: "0 0.14em" }}>{c.heroJoiner}</i>
            <span>{second}</span>
          </div>
          <img src={`${A}/divider.webp`} alt="" style={{ display: "block", width: u(340), margin: `${u(6)} auto 0` }} />
          {p.isoDate && (
            <div style={{ display: "inline-block", marginTop: u(10), fontFamily: F_K, fontWeight: 700, color: "#FFF1DC", fontSize: u(13), letterSpacing: "0.26em", textTransform: "uppercase", textShadow: glow }}>
              {dateText(p.isoDate, p.locale)}
            </div>
          )}
          {p.city && <div style={{ marginTop: u(4), fontStyle: "italic", color: "rgba(255,241,220,.88)", fontSize: u(16), letterSpacing: "0.14em", textShadow: glow }}>{p.city}</div>}
        </div>
      </div>
      <div
        style={{
          order: 2,
          flexShrink: 0,
          position: "relative",
          zIndex: 1,
          width: "100%",
          aspectRatio: "941 / 1672",
          marginTop: vw(-46),
          WebkitMaskImage: "linear-gradient(transparent 0,#000 26%)",
          maskImage: "linear-gradient(transparent 0,#000 26%)",
        }}
      >
        <img src={`${A}/temple.webp`} alt="" style={{ ...fill, objectFit: "cover" }} />
      </div>
      <Toran />
    </div>
  );
}

/**
 * Inner pages: warm sandstone paper under a light veil, the marigold toran across the head and a fine gold border
 * with the hero's flower divider at the foot. `:not(:has(.k-page + .k-page))` picks out the single-page card, which runs tighter. The injected rules put the template's fonts on the engine's text
 * (Cormorant for reading, Cinzel for headings, Tangerine for the names, Tiro for Devanagari verses).
 */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `linear-gradient(rgba(${PAPER},.9),rgba(${PAPER},.9)), #FFF6EC url(${A}/pattern-sandstone.webp) 0 0 / 46% auto repeat` }}>
      <style>{`
        .k-inner{font-family:${F_D};font-weight:500}
        .k-display{font-family:${F_K};font-weight:500}
        .k-display[lang="sa"]{font-family:${F_H};font-weight:400;letter-spacing:0}
        .k-ay-name{font-family:${F_S};font-weight:700;line-height:1;font-size:3em!important;color:${MAROON}}
        .k-inner:has(.k-events):not(:has(.k-rule)){font-size:1.02em}.k-inner{inset:13.4% 10% 12.2%;font-size:1.04em}
        .k-root:not(:has(.k-page + .k-page)) .k-inner{font-size:.99em}
        .k-root:not(:has(.k-page + .k-page)) .k-ay-name{font-size:2.75em!important}
        .k-root:not(:has(.k-page + .k-page)) .k-ay-diya{width:3.8em!important}
        .k-root:not(:has(.k-page + .k-page)) .k-ay-qr{width:70%!important}
        .k-accent{color:${VERMILION}}
        .k-muted{color:#6A4A38}
        .k-rule{background:linear-gradient(90deg,transparent,${GOLD},transparent);opacity:1;height:0.3mm}
        .k-events td{border-bottom-color:rgba(176,122,34,.38)}
      `}</style>
      <div style={{ position: "absolute", left: "4mm", right: "4mm", bottom: "4mm", top: u(104), border: `0.3mm solid ${BRIGHT_GOLD}`, borderRadius: "0.8mm" }} />
      <Toran />
      <img src={`${A}/divider.webp`} alt="" className="k-ay-foot" style={{ position: "absolute", left: "26%", width: "48%", bottom: "5%" }} />
    </div>
  );
}

/** A diya over "॥ श्री राम ॥", the line the website's hero opens with (the same in every language). */
function Invocation() {
  return (
    <>
      <img src={`${A}/diya.webp`} alt="" className="k-ay-diya" style={{ width: "4.2em", display: "block" }} />
      <p style={{ fontFamily: F_H, fontSize: "1.1em", marginTop: "0.25em", color: MAROON, letterSpacing: "0.04em" }}>{ayodhyaCopy.en.heroBlessing}</p>
    </>
  );
}

const ICON_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

/** The carved medallion of the celebration, as on the website's arches. */
function Marker({ kind }: { kind: string }) {
  const icon = ICON_KIND[kind];
  if (!icon) return null;
  return <img src={`${A}/icon-${icon}.webp`} alt="" style={{ width: "1.9em", height: "1.9em", display: "block" }} />;
}

/** The QR on a white card (quiet zone kept) with a thin gold border. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-ay-qr" style={{ background: "#fff", padding: "5%", width: "84%", margin: "0 auto", border: `0.3mm solid ${BRIGHT_GOLD}`, borderRadius: "1mm" }}>
        <div className="k-qr" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </>
  );
}

export const ayodhyaKankotri: KankotriStyle = {
  match: (c) => c.base === "ayodhya" || c.sections.find((s) => s.key === "hero")?.variant === "ayodhya",
  Cover,
  Pages: (p) => ayodhyaPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-ay-name",
  Traditional: ayodhyaTraditional,
};
