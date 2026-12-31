import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Diva skin of the traditional kankotri: the starry night, the marigold toran, a lamp-lit cream arch inside the website's
 * arch of diyas, and the courtyard parapet with its burning lamps at the foot. All art is the template's own.
 */
const A = "/templates/diva";

/** A burning lamp `w` wide whose base stands `bottom` above the page's foot, centred on `x`. */
function Lamp({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = (w * 130) / 220;
  const f = w * 0.15;
  return (
    <>
      <div aria-hidden style={{ position: "absolute", left: u(x - w * 0.45), bottom: u(bottom + h * 0.55), width: u(w * 0.9), height: u(w * 0.75), background: "radial-gradient(closest-side, rgb(255 184 70 / 0.55), transparent)" }} />
      <Pic src={`${A}/bigdiya-660.webp`} style={{ left: u(x - w / 2), bottom: u(bottom), width: u(w) }} />
      <Pic src={`${A}/flame.webp`} style={{ left: u(x - f / 2), bottom: u(bottom + h * 0.83), width: u(f) }} />
    </>
  );
}

const Parapet = () => <Pic src={`${A}/parapet.webp`} style={{ left: 0, bottom: 0, width: "100%" }} />;

/** Lengths of the marigold toran hanging down both sides of the page. */
function SideGarlands({ length }: { length: number }) {
  const h = (length * 44) / 390;
  const at = (x: number, turn: number) => (
    <Pic src={`${A}/toran.webp`} style={{ left: u(x - length / 2), top: u(30 + length / 2 - h / 2), width: u(length), transform: `rotate(${turn}deg)` }} />
  );
  return (
    <>
      {at(h / 2 - 8, -90)}
      {at(567 - h / 2, 90)}
    </>
  );
}

function front(kind: TraditionalPageKind, index: number) {
  return (
    <>
      <Pic src={`${A}/toran.webp`} style={{ left: 0, top: 0, width: "100%" }} />
      {kind !== "cover" && <SideGarlands length={kind === "invitation" ? 520 : index % 2 ? 300 : 380} />}
      <Parapet />
      {kind === "cover" ? (
        <>
          <Pic src={`${A}/arch-1170.webp`} style={{ left: u(2), top: u(58), width: u(555) }} />
          <Lamp x={279.5} bottom={16} w={230} />
          <Lamp x={72} bottom={20} w={90} />
          <Lamp x={487} bottom={20} w={90} />
        </>
      ) : kind === "invitation" ? (
        <>
          <Lamp x={279.5} bottom={10} w={150} />
          <Lamp x={62} bottom={52} w={84} />
          <Lamp x={497} bottom={52} w={84} />
        </>
      ) : kind === "events" ? (
        <>
          <Lamp x={index % 2 ? 130 : 70} bottom={18} w={104} />
          <Lamp x={index % 2 ? 429 : 489} bottom={18} w={104} />
        </>
      ) : kind === "family" ? (
        <>
          <Lamp x={index % 2 ? 90 : 279.5} bottom={14} w={118} />
          {index % 2 ? <Lamp x={469} bottom={14} w={118} /> : null}
        </>
      ) : (
        <>
          <Lamp x={279.5} bottom={10} w={index % 2 ? 160 : 130} />
          <Lamp x={66} bottom={40} w={78} />
          <Lamp x={493} bottom={40} w={78} />
        </>
      )}
    </>
  );
}

export const divaTraditional = sceneSkin({
  id: "dva",
  scene: () => ({ background: `url(${A}/night.webp) 50% 0 / ${u(390)} ${u(390)} repeat, #1d1542` }),
  panel: (kind) => (kind === "cover" ? { top: 112, left: 78, right: 78, bottom: 130 } : { top: 66, left: 32, right: 32, bottom: 96 }),
  panelStyle: { path: SHAPES.round, fill: ["#fff8e8", "#fbe9c6"], border: ["#ffe2a0", "#c98a2e", "#f8d98c", "#a96a1e"], borderWidth: 7, keylines: [["#8a3320", 2], ["#c99a3f", 1, "1 5"]], shadow: "rgb(255 170 60 / 0.4)" },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: 36, side: 20, bottom: 0, fromPageBottom: 214 }
      : { top: 40, side: 22, bottom: 0, fromPageBottom: kind === "events" || kind === "family" ? 144 : 156 },
  tokens: { title: "#8a2a17", text: "#2e1d4d", name: "#a8251c", label: "#2a1f55", labelInk: "#ffd27a", rule: "#b8822c", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  base: 13,
  Ornament: () => <RuleOrnament color="#b8822c" mark={<Pic src={`${A}/diya-120.webp`} style={{ position: "static", width: u(20) }} />} />,
});
