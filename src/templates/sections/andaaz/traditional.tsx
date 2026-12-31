import { SHAPES } from "../../kankotri/traditional/floral";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Andaaz skin of the traditional kankotri: the website's arched French doors opening on the sheer curtain (stills of its
 * opening film), the crystal chandelier, the sepia bouquets and the engraving of the house. No deity art.
 */
const A = "/templates/andaaz";
const F_SANS = `"Andaaz Montserrat", Montserrat, var(--wf-hind-vadodara), var(--wf-hind), sans-serif`;
const F_SERIF = `var(--w-font-display), var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), serif`;
const F_BRUSH = `"Andaaz Alex Brush", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;

/** The house is engraved in white; printed here in sepia ink. */
const SEPIA = "brightness(0.62) sepia(1) saturate(2.2) contrast(1.2)";

/** The two leaves of the doorway standing open at the page's sides. */
function Doors({ width }: { width: number }) {
  return (
    <>
      <Pic src={`/kankotri/print/andaaz/door-left.webp`} style={{ left: 0, top: 0, width: u(width), height: "100%", objectFit: "cover", objectPosition: "100% 50%" }} />
      <Pic src={`/kankotri/print/andaaz/door-right.webp`} style={{ right: 0, top: 0, width: u(width), height: "100%", objectFit: "cover", objectPosition: "0% 50%" }} />
    </>
  );
}

function Bouquets({ w }: { w: number }) {
  const s = { bottom: u(-w * 0.1), width: u(w), filter: `drop-shadow(0 ${u(3)} ${u(4)} rgb(84 62 18 / 0.3))` };
  return (
    <>
      <Pic src={`${A}/vintage-flowers.png`} style={{ ...s, left: u(-w * 0.2), transform: "rotate(14deg)" }} />
      <Pic src={`${A}/vintage-flowers.png`} style={{ ...s, right: u(-w * 0.2), transform: "scaleX(-1) rotate(14deg)" }} />
    </>
  );
}

/** Painted Hindu deity art (the card default) is left off this Muslim design. */
const NO_DEITY = `.kt-page img[src^="/kankotri/deity/"]{display:none !important}`;

function front(kind: TraditionalPageKind, index: number) {
  const venue = (w: number, bottom: number) => <Pic src={`${A}/venue.png`} style={{ left: "50%", marginLeft: u(-w / 2), bottom: u(bottom), width: u(w), filter: SEPIA }} />;
  const chandelier = (w: number, top: number) => <Pic src={`${A}/chandelier.png`} style={{ left: "50%", marginLeft: u(-w / 2), top: u(top), width: u(w), filter: `sepia(0.5) saturate(1.4) brightness(0.88) drop-shadow(0 ${u(5)} ${u(6)} rgb(84 62 18 / 0.45))` }} />;
  if (kind === "cover")
    return (
      <>
        <Doors width={66} />
        {chandelier(150, -18)}
        {venue(350, 14)}
        <Bouquets w={190} />
      </>
    );
  if (kind === "invitation")
    return (
      <>
        <Doors width={54} />
        {chandelier(112, -14)}
        {venue(200, 14)}
        <Bouquets w={160} />
      </>
    );
  const k = (index + (kind === "family" ? 1 : 0)) % 2;
  return (
    <>
      {chandelier(98, -14)}
      {venue(k ? 180 : 220, 10)}
      <Bouquets w={k ? 180 : 160} />
      {(k === 1 || kind === "page") && (
        <>
          <Pic src={`${A}/vintage-flowers.png`} style={{ left: u(-30), top: u(-24), width: u(120), transform: "rotate(135deg)" }} />
          <Pic src={`${A}/vintage-flowers.png`} style={{ right: u(-30), top: u(-24), width: u(120), transform: "scaleX(-1) rotate(135deg)" }} />
        </>
      )}
    </>
  );
}

export const andaazTraditional = sceneSkin({
  id: "and",
  scene: (kind) =>
    kind === "cover" || kind === "invitation"
      ? { src: `/kankotri/print/andaaz/curtain.jpg`, background: "#eee7d7" }
      : { src: `${A}/paper.jpg`, background: "#f7f1e5" },
  wash: "linear-gradient(180deg, rgb(250 240 214 / 0.2), rgb(214 188 140 / 0.3))",
  panel: (kind) =>
    kind === "cover" ? { top: 66, left: 80, right: 80, bottom: 206 } : kind === "invitation" ? { top: 58, left: 66, right: 66, bottom: 124 } : { top: 52, left: 44, right: 44, bottom: 104 },
  panelStyle: { path: SHAPES.ogee, fill: ["#fffdf7", "#f8efdc"], border: ["#efdca8", "#a9842f", "#f6e7ba", "#795707"], borderWidth: 5, keylines: [["#c5a358", 1.2], ["#c5a358", 0.8, "3 3"]], shadow: "rgb(84 62 18 / 0.35)" },
  front: (kind, index) => (
    <>
      <style>{NO_DEITY}</style>
      {front(kind, index)}
    </>
  ),
  inset: (kind) =>
    kind === "cover" ? { top: 70, side: 28, bottom: 14 } : kind === "invitation" ? { top: 68, side: 28, bottom: 24 } : { top: 64, side: 32, bottom: 24 },
  tokens: (locale) => ({ title: "#795707", text: "#35312b", name: "#6b4a10", label: "#795707", labelInk: "#fbf6e9", rule: "#c5a358", fontTitle: F_SERIF, fontText: F_SANS, fontName: locale === "en" ? F_BRUSH : F_SERIF }),
  base: 12,
  Ornament: () => <RuleOrnament color="#c5a358" />,
});
