import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { safedrannTraditional } from "./traditional";
import { dateText } from "../dsi/format";
import { SAFED_ART } from "./art";
import { safedPages } from "./kankotri-pages";
import { safedCopy } from "./strings";

/**
 * Safed Rann Kankotri. The cover is the website hero rebuilt for print: the White Desert of Kutch under the full moon,
 * the Kutchi toran and lanterns above, the names in white capitals, the decorated camel kneeling on the salt (sizes are
 * `--k-u` / `--k-vw` units, see KankotriCoverProps).
 */

const A = SAFED_ART;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_B = `"PL SR Rasa", ${TAIL}`;
const F_D = `"PL SR Marcellus", ${TAIL}`;
const F_S = `"PL SR Alex Brush", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_K = `"PL SR Jost", var(--wf-hind-vadodara), var(--wf-hind), "Helvetica Neue", Arial, sans-serif`;
const GOLD_2 = "#F1D592";
const INDIGO = "#121B3A";

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = safedCopy[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const lantern: CSSProperties = { position: "absolute", zIndex: 3, top: u(54), width: u(46), filter: "drop-shadow(0 0 22px rgba(255,190,90,.6))" };
  return (
    <div style={{ ...fill, overflow: "hidden", background: INDIGO, color: "#1D2433", fontFamily: F_B, fontSize: u(18), lineHeight: 1.65 }}>
      {/* the salt flat under the full moon, with the website's night veil */}
      <div aria-hidden style={fill}>
        <img src={`${A}/rann-moon.webp`} alt="" style={{ ...fill, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(8,12,32,.55),rgba(8,12,32,.25) 45%,rgba(8,12,32,.45))" }} />
      </div>
      <img src={`${A}/moon.webp`} alt="" style={{ position: "absolute", zIndex: 1, right: vw(20), top: "13%", width: vw(13), filter: "drop-shadow(0 0 30px rgba(220,230,255,.75)) drop-shadow(0 0 70px rgba(200,215,255,.4))" }} />
      {/* the Kutchi toran across the top, the two lanterns hanging from it */}
      <div aria-hidden style={{ position: "absolute", zIndex: 3, left: 0, right: 0, top: u(-4), height: u(78), background: `url(${A}/toran.webp) 50% 0 / auto 100% repeat-x`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.45))" }} />
      <img src={`${A}/lantern.webp`} alt="" style={{ ...lantern, left: vw(4) }} />
      <img src={`${A}/lantern.webp`} alt="" style={{ ...lantern, right: vw(4) }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 4, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${u(142.92)} ${u(76)} ${u(238.2)}` }}>
        <div style={{ textAlign: "center", color: "#FFF8EC", width: "100%" }}>
          <small style={{ display: "block", fontFamily: F_S, fontSize: u(30), lineHeight: 1.65, color: GOLD_2 }}>{c.heroBlessing}</small>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              columnGap: "0.25em",
              fontFamily: F_D,
              fontWeight: 400,
              fontSize: vw(8.6),
              lineHeight: 1.04,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: "#FFFDF8",
              textShadow: `0 0 ${u(24)} rgba(200,215,255,.55), 0 ${u(2)} ${u(4)} rgba(0,0,0,.5)`,
            }}
          >
            <span>{first}</span>
            <i style={{ fontFamily: F_S, fontStyle: "normal", textTransform: "none", fontSize: "0.62em", letterSpacing: 0, color: GOLD_2 }}>{c.heroJoiner}</i>
            <span>{second}</span>
          </div>
          <img src={`${A}/divider.webp`} alt="" style={{ display: "block", width: u(300), margin: `${u(10)} auto ${u(12)}` }} />
          <small style={{ display: "block", fontFamily: F_K, fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: GOLD_2, fontSize: u(11.5), lineHeight: 1.65 }}>{c.heroKicker}</small>
          {p.isoDate && <div style={{ marginTop: u(10), fontFamily: F_K, fontWeight: 500, fontSize: u(13), letterSpacing: "0.32em", color: "#FFF8EC", textTransform: "uppercase" }}>{dateText(p.isoDate, p.locale)}</div>}
          {p.city && <div style={{ marginTop: u(4), fontStyle: "italic", color: "rgba(255,248,236,.86)", fontSize: u(17), letterSpacing: "0.14em" }}>{p.city}</div>}
        </div>
      </div>
      {/* the decorated camel, kneeling on the salt once it has walked in */}
      <div aria-hidden style={{ position: "absolute", zIndex: 3, left: vw(3), bottom: "7%", width: vw(46), aspectRatio: "420 / 396", filter: "drop-shadow(0 18px 14px rgba(0,0,0,.45))" }}>
        <img src={`${A}/camel-kneel.webp`} alt="" style={{ position: "absolute", left: "-8%", bottom: 0, width: "100%", height: "auto" }} />
      </div>
    </div>
  );
}

/** `n` millimetres of an A5 page (148 mm wide), scaled to the real page. */
const mm = (n: number) => `calc(${n} * var(--k-w) / 148)`;
const RED = "#B3261E";
const MARIGOLD = "#DB7A1E";

/**
 * Inner pages: white salt-flat paper under the same Kutchi toran as the cover, the embroidered strip at the foot, a thin red
 * rule down each side. Names are Marcellus capitals in indigo as on the website's card; display text is Marcellus.
 */
function Frame({ page }: { page: number }) {
  // Page 0 is only ever the single-page card (the cover replaces it otherwise); it carries everything, so it runs tighter.
  const one = page === 0;
  const rule: CSSProperties = { position: "absolute", top: u(70), bottom: "5.4%", width: 0, borderLeft: `${mm(0.4)} solid ${RED}` };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `linear-gradient(rgba(247,244,236,.86),rgba(247,244,236,.86)), #F7F4EC url(${A}/pattern-salt.webp) 0 0 / ${u(420)} auto repeat` }}>
      <style>{`.k-inner:has(.k-events):not(:has(.k-rule)){font-size:.88em}.k-inner{inset:13.2% 12.5% 11.8%}.k-page:has(.sr-one){font-size:calc(var(--k-w) / 148 * 2.75)}.k-page:has(.sr-one) .k-inner{inset:12% 11% 11%}.k-display{font-family:${F_D}}.sr-name{font-family:${F_D};font-size:2.15em!important;line-height:1.12;letter-spacing:.05em;text-transform:uppercase;color:${INDIGO}}.k-events td{padding:.36em .3em}.k-rule{background:${RED}}.k-events td{border-bottom-color:rgba(179,38,30,.28)}`}</style>
      <div style={{ ...rule, left: "5.6%" }} />
      <div style={{ ...rule, left: "6.4%", borderLeftWidth: mm(0.2), borderColor: "#D4A64A" }} />
      <div style={{ ...rule, right: "5.6%" }} />
      <div style={{ ...rule, right: "6.4%", borderLeftWidth: mm(0.2), borderColor: "#D4A64A" }} />
      <div style={{ position: "absolute", zIndex: 1, left: 0, right: 0, top: u(-4), height: u(78), background: `url(${A}/toran.webp) 50% 0 / auto 100% repeat-x`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.3))" }} />
      <img src={`${A}/divider.webp`} alt="" style={{ position: "absolute", left: "18%", width: "64%", bottom: "2.6%" }} />
      {one && <i className="sr-one" />}
    </div>
  );
}

/** The Gujarati kankotri lines that open the website's invitation card: Shri Ganeshaya Namah and "Shubh Lagna". */
function Invocation() {
  const c = safedCopy.en;
  return (
    <>
      <p lang="gu" style={{ margin: 0, fontFamily: F_B, fontWeight: 600, color: RED, fontSize: "1em", letterSpacing: "0.02em" }}>{c.ganesh}</p>
      <p lang="gu" style={{ margin: "0.05em 0 0", fontFamily: F_B, fontWeight: 600, color: MARIGOLD, fontSize: "1.55em", lineHeight: 1.2 }}>{c.shubh}</p>
    </>
  );
}

const ICON_KIND: Record<string, string> = { haldi: "pithi", mehndi: "mehendi", sangeet: "garba", garba: "garba", ceremony: "hastmelap", reception: "reception", ganesh: "ganesh", engagement: "engagement" };

/** The embroidered badge of the celebration, as on the website's niches; a small embroidered diamond when the kind has none. */
function Marker({ kind }: { kind: string }) {
  const icon = ICON_KIND[kind];
  if (!icon) return <i style={{ display: "block", width: "0.8em", height: "0.8em", margin: "0.5em", transform: "rotate(45deg)", background: RED, boxShadow: `inset 0 0 0 0.12em #F7F4EC, 0 0 0 0.1em ${RED}` }} />;
  return <img src={`${A}/icon-${icon}.webp`} alt="" style={{ width: "1.9em", height: "auto", display: "block" }} />;
}

/** The code on white cloth with a red stitched edge; the code itself stays square with its quiet zone. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "6%", border: `${mm(0.5)} solid ${RED}`, outline: `${mm(0.25)} dashed ${RED}`, outlineOffset: mm(0.7), aspectRatio: "1" }}>
        <div className="k-qr" style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const safedrannKankotri: KankotriStyle = {
  match: (c) => c.base === "safedrann" || c.sections.find((s) => s.key === "hero")?.variant === "safedrann",
  Cover,
  Pages: (p) => safedPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "sr-name",
  Traditional: safedrannTraditional,
};
