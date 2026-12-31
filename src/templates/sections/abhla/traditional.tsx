import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Abhla skin of the traditional kankotri: indigo cloth bordered with mirror work, the mirror toran and band, a cream arch,
 * the embroidered peacocks at the foot and the great mirror medallion (chakla) rising behind them. All art is the template's.
 */
const A = "/templates/abhla";

/** A peacock at each side, facing in. */
function Peacocks({ w, x, bottom }: { w: number; x: number; bottom: number }) {
  return (
    <>
      <Pic src={`${A}/mor-450.webp`} style={{ left: u(x), bottom: u(bottom), width: u(w) }} />
      <Pic src={`${A}/mor-450.webp`} style={{ right: u(x), bottom: u(bottom), width: u(w), transform: "scaleX(-1)" }} />
    </>
  );
}

/** The mirror medallion, centred on (x, y from the foot); the page crops what falls outside. */
function Chakla({ x, y, w, turn = 0 }: { x: number; y: number; w: number; turn?: number }) {
  return <Pic src={`${A}/chakla-1170.webp`} style={{ left: u(x - w / 2), bottom: u(y - w / 2), width: u(w), transform: `rotate(${turn}deg)` }} />;
}

function front(kind: TraditionalPageKind, index: number) {
  const edge = { position: "absolute", top: u(40), bottom: u(50), width: u(26), background: `url(${A}/edge.webp) 0 0 / 100% auto repeat-y` } as const;
  return (
    <>
      <div aria-hidden style={{ ...edge, left: 0 }} />
      <div aria-hidden style={{ ...edge, right: 0 }} />
      {kind === "cover" ? (
        <Chakla x={279.5} y={46} w={330} />
      ) : kind === "invitation" ? (
        <Chakla x={279.5} y={38} w={228} />
      ) : kind === "events" ? (
        <>
          <Chakla x={index % 2 ? 559 : 0} y={50} w={240} />
          <Chakla x={index % 2 ? 0 : 559} y={50} w={150} />
        </>
      ) : kind === "family" ? (
        <>
          <Chakla x={0} y={50} w={index % 2 ? 160 : 200} turn={12} />
          <Chakla x={559} y={50} w={index % 2 ? 200 : 160} turn={12} />
        </>
      ) : (
        <Chakla x={279.5} y={30} w={index % 2 ? 250 : 200} turn={index * 9} />
      )}
      <Pic src={`${A}/band.webp`} style={{ left: 0, bottom: 0, width: "100%" }} />
      {kind === "cover" ? (
        <Peacocks w={186} x={14} bottom={50} />
      ) : kind === "invitation" ? (
        <Peacocks w={146} x={28} bottom={48} />
      ) : kind === "events" ? (
        <Peacocks w={118} x={index % 2 ? 80 : 130} bottom={48} />
      ) : kind === "family" ? (
        <Peacocks w={120} x={136} bottom={48} />
      ) : (
        <Peacocks w={136} x={index % 2 ? 24 : 52} bottom={48} />
      )}
      <Pic src={`${A}/toran.webp`} style={{ left: 0, top: 0, width: "100%" }} />
    </>
  );
}

export const abhlaTraditional = sceneSkin({
  id: "abh",
  scene: () => ({ background: `url(${A}/indigo.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #1b1846` }),
  panel: (kind) => (kind === "cover" ? { top: 92, left: 46, right: 46, bottom: 172 } : { top: 84, left: 36, right: 36, bottom: 88 }),
  panelStyle: { path: SHAPES.scallop, fill: ["#fffaec", "#fbecca"], border: ["#f6cf6a", "#d9a53b", "#f8dc8c", "#b37e1f"], borderWidth: 6, keylines: [["#d92d6a", 2.2], ["#0d6b62", 1.4, "5 4"]], shadow: "rgb(0 0 0 / 0.5)" },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: 46, side: 30, bottom: 0, fromPageBottom: 250 }
      : { top: 44, side: 22, bottom: 0, fromPageBottom: kind === "invitation" ? 194 : kind === "page" ? 184 : 166 },
  tokens: { title: "#9c1450", text: "#2b1a3d", name: "#b01457", label: "#0d6b62", labelInk: "#fff0c4", rule: "#c08a24", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  base: 13,
  Ornament: () => <RuleOrnament color="#c08a24" />,
});
