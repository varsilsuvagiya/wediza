import { SHAPES } from "../../kankotri/traditional/floral";
import { Pic, sceneSkin, u } from "../../kankotri/traditional/scene";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Jannat Bagh skin of the traditional kankotri: the website's painted gardens (dawn, dusk pool, lit night) on every page,
 * an inlaid marble arch holding the text, and the rose beds, lanterns, bulbuls and peacocks around it. No deity art.
 */
const A = "/templates/jannatbagh";
const F_D = `"PL Cormorant Garamond", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_S = `"PL Great Vibes", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;

const SCENES = ["garden-flow", "pool", "night-lit", "garden-dry"];
const sceneOf = (kind: TraditionalPageKind, index: number) =>
  kind === "cover" ? 0 : kind === "invitation" ? 1 : kind === "events" ? 2 + index : kind === "family" ? 1 + index : 3 + index;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
/** The couple on the pavilion steps, cut from the website's painting. */
function Couple({ width }: { width: number }) {
  const [x, y, w, h] = [70, 440, 760, 760];
  const mask = "radial-gradient(75% 85% at 50% 65%, #000 70%, transparent 98%)";
  return (
    <div aria-hidden style={{ position: "absolute", left: "50%", marginLeft: u(-width / 2), bottom: 0, width: u(width), aspectRatio: `${w} / ${h}`, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
      <img src={`${A}/couple-pavilion.webp`} alt="" style={{ position: "absolute", maxWidth: "none", width: `${(900 / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </div>
  );
}

/** Painted Hindu deity art (the card default) is left off this Muslim design. */
const NO_DEITY = `.kt-page img[src^="/kankotri/deity/"]{display:none !important}`;

function front(kind: TraditionalPageKind, index: number) {
  if (kind === "cover")
    return (
      <>
        <Couple width={340} />
        <Pic src={`${A}/urn.webp`} style={{ left: u(-6), bottom: u(-4), width: u(132) }} />
        <Pic src={`${A}/urn.webp`} style={{ right: u(-6), bottom: u(-4), width: u(132) }} />
        <Pic src={`${A}/bulbul-1.webp`} style={{ left: u(2), top: u(150), width: u(78) }} />
        <Pic src={`${A}/bulbul-3.webp`} style={{ right: u(2), top: u(150), width: u(78) }} />
      </>
    );
  const alt = (index + (kind === "family" ? 1 : 0)) % 2;
  return (
    <>
      <Pic src={`${A}/lantern.webp`} style={{ left: u(6), top: u(-24), width: u(46) }} />
      <Pic src={`${A}/lantern.webp`} style={{ right: u(6), top: u(-24), width: u(46) }} />
      {(kind === "invitation" || (kind === "events" && !alt)) && <Pic src={`${A}/peacocks.webp`} style={kind === "events" ? { left: u(110), bottom: u(30), width: u(340) } : { left: u(34), bottom: u(46), width: u(491) }} />}
      <Pic src={`${A}/rose-bush.webp`} style={{ left: u(-60), bottom: u(-26), width: u(260) }} />
      <Pic src={`${A}/rose-bush.webp`} style={{ right: u(-60), bottom: u(-26), width: u(260), transform: "scaleX(-1)" }} />
      {(kind === "family" || kind === "page" || alt === 1) && (
        <>
          <Pic src={`${A}/bulbul-2.webp`} style={{ left: u(150), bottom: u(30), width: u(76), transform: alt ? "none" : "scaleX(-1)" }} />
          <Pic src={`${A}/lamp.webp`} style={{ left: "50%", marginLeft: u(-34), bottom: u(12), width: u(68) }} />
          <Pic src={`${A}/bulbul-4.webp`} style={{ right: u(150), bottom: u(30), width: u(76) }} />
        </>
      )}
    </>
  );
}

export const jannatbaghTraditional = sceneSkin({
  id: "jan",
  scene: (kind, index) => ({ src: `${A}/${SCENES[sceneOf(kind, index) % SCENES.length]}.webp`, position: "50% 100%" }),
  panel: (kind) =>
    kind === "cover" ? { top: 18, left: 58, right: 58, bottom: 312 } : kind === "invitation" || kind === "events" ? { top: 40, left: 38, right: 38, bottom: 130 } : { top: 34, left: 34, right: 34, bottom: 104 },
  panelStyle: { path: SHAPES.ogee, fill: ["#fffdf8", "#fbf3e6"], border: ["#f3dc9c", "#a8823e", "#f8e8b8", "#8a6a2e"], borderWidth: 6, keylines: [["#0E4A38", 1.4], ["#9E1B32", 0.8, "2 3"]], shadow: "rgb(20 20 40 / 0.45)" },
  front: (kind, index) => (
    <>
      <style>{NO_DEITY}</style>
      {front(kind, index)}
    </>
  ),
  inset: (kind) =>
    kind === "cover" ? { top: 56, side: 34, bottom: 0, fromPageBottom: 344 } : kind === "invitation" ? { top: 70, side: 38, bottom: 30 } : { top: 66, side: 34, bottom: 34 },
  tokens: (locale) => ({ title: "#0E4A38", text: "#24302A", name: "#9E1B32", label: "#0E4A38", labelInk: "#FBF3E6", rule: "#A8823E", fontTitle: F_D, fontText: F_D, fontName: locale === "en" ? F_S : F_D }),
  base: 12.5,
  Ornament: () => <Pic src={`${A}/divider.webp`} style={{ position: "static", width: "62%" }} />,
});
