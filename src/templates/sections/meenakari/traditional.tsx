import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Meenakari skin of the traditional kankotri: every page is the enamel wall with the jewelled doorway round an ivory chamber.
 * The cover is the website's first screen (narrow door, the two peacocks and the lit lamp on the jewelled belt); the other
 * pages stand in the wide door, with peacocks, pearl swags, niches and lotus medallions in turn.
 */

const ART = "/templates/meenakari";
const u = (n: number) => `calc(${n} * var(--k-u))`;

function Img({ f, style }: { f: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`${ART}/${f}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", maxWidth: "none", ...style }} />;
}

const wall: CSSProperties = { position: "absolute", inset: 0, background: `url("${ART}/wall.webp") 50% 0 / ${u(172)} ${u(149)}, #06393b` };
const chamber: CSSProperties = { position: "absolute", background: "radial-gradient(ellipse at 50% 45%, #fffdf2, #fbf1da 70%, #f1dfb8)" };
const belt: CSSProperties = { position: "absolute", left: 0, right: 0, bottom: 0, height: u(64), background: `url("${ART}/belt.webp") 50% 0 / ${u(60)} ${u(64)} repeat-x` };

/** The narrow door of the phone screen: 1170 × 2820, its pillars run off the foot of the page. */
function CoverArt() {
  return (
    <>
      <div style={{ ...chamber, left: u(52), right: u(52), top: u(60), bottom: 0 }} />
      <Img f="door-m-1170" style={{ left: 0, top: u(-62), width: u(559) }} />
      <div style={belt} />
      <Img f="figures-m-1170" style={{ left: u(44), width: u(471), bottom: u(36) }} />
    </>
  );
}

/** The wide door: its foot is repeated downwards so the pillars reach the belt. */
function Door() {
  const w = 646;
  const x = (559 - w) / 2;
  const top = -34;
  const h = (w * 1128) / 1408;
  return (
    <>
      <div style={{ ...chamber, left: u(30), right: u(30), top: u(40), bottom: u(20) }} />
      <div style={{ position: "absolute", left: u(x), width: u(w), top: u(top + h - 2), bottom: 0, background: `url("/kankotri/print/meenakari/pillars.webp") 0 0 / 100% ${u((w * 64) / 1408)} repeat-y` }} />
      <Img f="door-d-1408" style={{ left: u(x), top: u(top), width: u(w) }} />
    </>
  );
}

/** Pearl strands hanging in the two corners under the arch. */
function Strands({ n = 0 }: { n?: number }) {
  return (
    <>
      <Img f={`strand-${n}`} style={{ left: u(34), top: u(96), width: u(26) }} />
      <Img f={`strand-${n}`} style={{ right: u(34), top: u(96), width: u(26) }} />
    </>
  );
}

function Foot({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  if (kind === "invitation")
    return (
      <>
        <div style={belt} />
        <Img f="figures-m-1170" style={{ left: u(105), width: u(349), bottom: u(44) }} />
      </>
    );
  if (kind === "events")
    return (
      <>
        <div style={belt} />
        <Img f="niche" style={{ left: u(22), bottom: u(52), width: u(48) }} />
        <Img f="niche" style={{ right: u(22), bottom: u(52), width: u(48), transform: "scaleX(-1)" }} />
        <Img f="haar-1170" style={{ left: u(140), width: u(279), bottom: u(52) }} />
      </>
    );
  const peacocks = kind === "family" || index % 2 === 0;
  return (
    <>
      <div style={belt} />
      {peacocks ? (
        <Img f="figures-m-1170" style={{ left: u(115), width: u(329), bottom: u(44) }} />
      ) : (
        <>
          <Img f="niche" style={{ left: u(22), bottom: u(52), width: u(48) }} />
          <Img f="niche" style={{ right: u(22), bottom: u(52), width: u(48), transform: "scaleX(-1)" }} />
          <Img f="coin-peacock" style={{ left: u(242), bottom: u(40), width: u(76) }} />
          <Img f="coin-garnet" style={{ left: u(164), bottom: u(44), width: u(60) }} />
          <Img f="coin-garnet" style={{ right: u(164), bottom: u(44), width: u(60) }} />
        </>
      )}
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  return (
    <>
      <div style={wall} />
      {kind === "cover" ? (
        <CoverArt />
      ) : (
        <>
          <Door />
          {(kind === "invitation" || kind === "page") && <Strands n={index % 3} />}
          <Foot kind={kind} index={index} />
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") return { top: 250, bottom: 262, left: 94, right: 94 };
  const side = { left: 66, right: 66 };
  if (kind === "invitation") return { top: 150, bottom: 214, ...side };
  if (kind === "events") return { top: 146, bottom: 186, ...side };
  const peacocks = kind === "family" || index % 2 === 0;
  return { top: 146, bottom: peacocks ? 208 : 136, ...side };
}

export const meenakariTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#6b1428",
    text: "#3b2a1d",
    name: "#8e1537",
    label: "#0c4643",
    labelInk: "#fbf3e2",
    rule: "#a87a28",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? "var(--w-font-script)" : "var(--w-font-display)",
  }),
  Art,
  window: windowFor,
  base: 13,
};
