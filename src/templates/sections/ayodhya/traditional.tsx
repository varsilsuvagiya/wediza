import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Ayodhya skin of the traditional kankotri: every page is the website's sandstone temple doorway (invite-card: shikhara
 * domes, marigold garlands, lotus plinth, cream panel) standing on carved sandstone, the text in its cream panel and a
 * painted object in the round medallion under the domes. The cover stands on the night-blue lotus pattern of the lit temple
 * with the marigold toran across the top and Siya-Ram at the foot; the functions have the two elephants, the family lists
 * the kalash, the free pages the lotus. Sizes are reference px (1/559 of the page width).
 */

const ART = "/templates/ayodhya";
const u = (n: number) => `calc(${n} * var(--k-u))`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

/** invite-card.webp (900 × 1202) laid on the page, stretched a little to the A4 height. */
const CARD = { left: 16, top: 24, width: 527, height: 745 };
const sx = CARD.width / 900;
const sy = CARD.height / 1202;
/** Centre of the medallion under the domes (source 450, 275; radius 62). */
const MEDALLION = { x: CARD.left + 450 * sx, y: CARD.top + 275 * sy, d: 2 * 58 * sx };

function Img({ src, style }: { src: string; style: CSSProperties }) {
  return <img src={`${ART}/${src}`} alt="" aria-hidden style={{ position: "absolute", display: "block", ...style }} />;
}

function Ground({ night }: { night?: boolean }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: night ? "#1b2340" : "#f1cdb6",
        backgroundImage: `url(${ART}/${night ? "pattern-dusk" : "pattern-sandstone"}.webp)`,
        backgroundSize: `${u(150)} ${u(150)}`,
      }}
    />
  );
}

const ICON: Record<TraditionalPageKind, string> = { cover: "lotus.webp", invitation: "kalash.webp", events: "diya.webp", family: "lotus.webp", page: "kalash.webp" };

function Art({ kind }: { kind: TraditionalPageKind; index: number }) {
  return (
    <>
      <Ground night={kind === "cover"} />
      <Img src="invite-card.webp" style={{ left: u(CARD.left), top: u(CARD.top), width: u(CARD.width), height: u(CARD.height) }} />
      <Img src={ICON[kind]} style={{ left: u(MEDALLION.x - MEDALLION.d / 2), top: u(MEDALLION.y - MEDALLION.d / 2), width: u(MEDALLION.d), height: u(MEDALLION.d), objectFit: "contain" }} />
      {kind === "cover" && (
        <>
          <Img src="toran.webp" style={{ left: 0, top: 0, width: "100%" }} />
          <Img src="siya-ram.webp" style={{ left: "50%", width: u(176), marginLeft: u(-88), bottom: u(30) }} />
        </>
      )}
      {kind === "invitation" && <Img src="diya.webp" style={{ left: "50%", width: u(64), marginLeft: u(-32), bottom: u(84) }} />}
      {kind === "events" && <Img src="elephants.webp" style={{ left: "50%", width: u(300), marginLeft: u(-150), bottom: u(76) }} />}
      {kind === "family" && (
        <>
          <Img src="kalash.webp" style={{ left: u(98), width: u(38), bottom: u(82) }} />
          <Img src="kalash.webp" style={{ right: u(98), width: u(38), bottom: u(82) }} />
        </>
      )}
      {kind === "page" && <Img src="lotus.webp" style={{ left: "50%", width: u(70), marginLeft: u(-35), bottom: u(82) }} />}
    </>
  );
}

/** The cream panel: below the arch's garlands, inside the pillars, above the lotus plinth (and the art at the foot). */
function windowFor(kind: TraditionalPageKind) {
  // The garlands hang to about 262 px under the arch; the text starts below them.
  const side = { left: 114, right: 114 };
  const top = 270;
  switch (kind) {
    case "cover":
      return { top: 262, bottom: 30 + (176 * 1061) / 700 - 18, ...side };
    case "events":
      return { top, bottom: 76 + (300 * 368) / 1100 + 2, ...side };
    case "invitation":
      return { top, bottom: 84 + 46, ...side };
    case "family":
      return { top, bottom: 82 + (38 * 610) / 420 + 4, ...side };
    default:
      return { top, bottom: 82 + 62, ...side };
  }
}

/** The golden sun with marigolds and lotus buds, the website's own divider. */
function Ornament() {
  return <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ display: "block", width: "62%", height: "auto" }} />;
}

function Monogram({ a, b }: { a: string; b: string }) {
  return (
    <p style={{ margin: 0, fontFamily: '"Great Vibes", var(--w-font-script)', color: "#b07a22", fontSize: "3.3em", lineHeight: 1, textShadow: "0 0.02em 0 #6b4a10" }}>
      {a}
      <span style={{ fontSize: "0.4em", margin: "0 0.22em", verticalAlign: "middle", color: "#e0761c" }}>✺</span>
      {b}
    </p>
  );
}

export const ayodhyaTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#8f1d14",
    text: "#4a2410",
    name: "#b3261e",
    label: "#f3c56f",
    labelInk: "#7a1a10",
    rule: "#b07a22",
    fontTitle: locale === "hi" ? "var(--wf-yatra), var(--w-font-display)" : "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? "var(--w-font-script)" : "var(--w-font-display)",
  }),
  Art,
  window: windowFor,
  base: 12.5,
  Ornament,
  Monogram,
};
