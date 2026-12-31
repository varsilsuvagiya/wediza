import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Kamal skin of the traditional kankotri: the dark pond, a cream arch with a gilt edge, the lotus garland hanging from the
 * head and lotuses, pads and buds floating at the foot, as on the website's first screen. All art is the template's own.
 */
const A = "/templates/kamal";

/** `name` centred on x, its base `bottom` above the page's foot. */
function At({ name, x, bottom, w, flip, rot = 0 }: { name: string; x: number; bottom: number; w: number; flip?: boolean; rot?: number }) {
  return <Pic src={`${A}/${name}.webp`} style={{ left: u(x - w / 2), bottom: u(bottom), width: u(w), transform: `${flip ? "scaleX(-1) " : ""}rotate(${rot}deg)`, transformOrigin: "50% 100%" }} />;
}

/** An open lotus resting on its pad. */
function Lotus({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  return (
    <>
      <At name="pad" x={x} bottom={bottom - w * 0.16} w={w * 1.35} />
      <At name="bloom" x={x} bottom={bottom + w * 0.06} w={w} />
    </>
  );
}

/** A bud on each side of the page. */
function Buds({ h, inset = 30, bottom = 30 }: { h: number; inset?: number; bottom?: number }) {
  const w = (h * 60) / 150;
  return (
    <>
      <At name="bud" x={inset} bottom={bottom} w={w} rot={-6} />
      <At name="bud" x={559 - inset} bottom={bottom} w={w} rot={6} flip />
    </>
  );
}

function front(kind: TraditionalPageKind, index: number) {
  return (
    <>
      <Pic src={`${A}/garland.webp`} style={{ left: 0, top: 0, width: "100%" }} />
      <Pic src={`${A}/shore-1170.webp`} style={{ left: 0, bottom: kind === "cover" ? u(-8) : u(-34), width: "100%" }} />
      {kind === "cover" ? (
        <>
          <Buds h={250} inset={26} bottom={44} />
          <At name="pad" x={92} bottom={46} w={190} />
          <At name="pad" x={467} bottom={46} w={190} flip />
          <At name="bloom" x={100} bottom={82} w={126} />
          <At name="bloom" x={459} bottom={82} w={126} />
          <Lotus x={279.5} bottom={34} w={240} />
        </>
      ) : kind === "invitation" ? (
        <>
          <Buds h={180} inset={14} />
          <Lotus x={279.5} bottom={18} w={150} />
          <Lotus x={90} bottom={22} w={92} />
          <Lotus x={469} bottom={22} w={92} />
        </>
      ) : kind === "events" ? (
        <>
          <Buds h={index % 2 ? 160 : 176} inset={14} />
          <Lotus x={index % 2 ? 140 : 86} bottom={22} w={112} />
          <Lotus x={index % 2 ? 419 : 473} bottom={22} w={112} />
        </>
      ) : kind === "family" ? (
        <>
          <Buds h={160} inset={14} />
          <Lotus x={index % 2 ? 420 : 139} bottom={20} w={118} />
          <Lotus x={index % 2 ? 110 : 450} bottom={18} w={78} />
        </>
      ) : (
        <>
          <Buds h={index % 2 ? 160 : 180} inset={14} />
          <Lotus x={279.5} bottom={18} w={index % 2 ? 165 : 135} />
          <At name="bloom" x={90} bottom={40} w={80} />
          <At name="bloom" x={469} bottom={40} w={80} />
        </>
      )}
    </>
  );
}

export const kamalTraditional = sceneSkin({
  id: "kml",
  scene: () => ({ background: `url(${A}/water.webp) 50% 0 / ${u(390)} ${u(390)} repeat, #0e3b43` }),
  panel: (kind) => (kind === "cover" ? { top: 72, left: 46, right: 46, bottom: 162 } : { top: 72, left: 30, right: 30, bottom: 88 }),
  panelStyle: { path: SHAPES.round, fill: ["#fffdf6", "#fcf0e2"], border: ["#f5dfa0", "#bd9540", "#f7e4ac", "#a47c2c"], borderWidth: 6, keylines: [["#c0426f", 1.6], ["#2f6b4a", 0.9, "1 4"]], shadow: "rgb(0 0 0 / 0.45)" },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: 42, side: 30, bottom: 0, fromPageBottom: 222 }
      : { top: 42, side: 22, bottom: 0, fromPageBottom: kind === "invitation" ? 152 : 144 },
  tokens: { title: "#a1285c", text: "#153f43", name: "#b0245a", label: "#11474d", labelInk: "#fbe7b0", rule: "#bd9540", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  base: 13,
  Ornament: () => <RuleOrnament color="#bd9540" mark={<Pic src={`${A}/bloom.webp`} style={{ position: "static", width: u(20) }} />} />,
});
