import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { GAJA_ART } from "./art";

/**
 * Gaja skin of the traditional kankotri: the royal elephant welcome. The cover is the hero scene (canopy, garland arch,
 * two caparisoned elephants with raised trunks on the red carpet); the inner pages stand a gilt ivory panel on crimson
 * brocade under the canopy, with elephants, parasols and garlands around it.
 */

const img = (name: string) => `${GAJA_ART}/${name}.webp`;
/** The elephant with its trunk raised, facing right (body-780 and the last frame of trunks-2880, flattened). */
const ELEPHANT = "/kankotri/print/gaja/elephant-raised.webp";
const SHADOW = `drop-shadow(0 ${u(3)} ${u(4)} rgb(60 0 10 / 0.35))`;

function Elephant({ right, w, x, bottom }: { right?: boolean; w: number; x: number; bottom: number }) {
  return <Pic src={ELEPHANT} style={{ [right ? "right" : "left"]: u(x), bottom: u(bottom), width: u(w), transform: right ? "scaleX(-1)" : undefined, filter: SHADOW }} />;
}

const band = (name: string, h: number, edge: "top" | "bottom") => (
  <div aria-hidden style={{ position: "absolute", left: 0, right: 0, [edge]: 0, height: u(h), background: `url(${img(name)}) 50% 0 / ${u(390 * (h / (name === "canopy" ? 60 : 48)))} ${u(h)} repeat-x${name === "carpet" ? ", #6d0a1f" : ""}` }} />
);

/** The two halves of the garland arch. */
function Garlands({ w, x, top }: { w: number; x: number; top: number }) {
  return (
    <>
      <Pic src={img("garland-tall-600")} style={{ left: u(x), top: u(top), width: u(w), filter: SHADOW }} />
      <Pic src={img("garland-tall-600")} style={{ right: u(x), top: u(top), width: u(w), transform: "scaleX(-1)", filter: SHADOW }} />
    </>
  );
}

function front(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") {
    return (
      <>
        {band("canopy", 80, "top")}
        <Garlands w={262} x={6} top={66} />
        <Pic src={img("knot")} style={{ left: "50%", marginLeft: u(-33), top: u(74), width: u(66) }} />
        <Pic src={img("parasol")} style={{ left: u(-6), top: u(74), width: u(92), transform: "rotate(-14deg)" }} />
        <Pic src={img("parasol")} style={{ right: u(-6), top: u(74), width: u(92), transform: "rotate(14deg)" }} />
        {band("carpet", 68, "bottom")}
        <Elephant w={272} x={-4} bottom={38} />
        <Elephant w={272} x={-4} bottom={38} right />
      </>
    );
  }
  const big = kind === "invitation";
  const variant = (kind === "events" ? index : kind === "family" ? index + 1 : kind === "page" ? index + 2 : 0) % 3;
  return (
    <>
      {band("canopy", 70, "top")}
      {band("carpet", 46, "bottom")}
      {variant === 1 ? (
        <>
          <Pic src={img("parasol")} style={{ left: u(-4), top: u(58), width: u(76), transform: "rotate(-16deg)" }} />
          <Pic src={img("parasol")} style={{ right: u(-4), top: u(58), width: u(76), transform: "rotate(16deg)" }} />
        </>
      ) : (
        <Garlands w={variant === 2 ? 72 : 86} x={-16} top={56} />
      )}
      <Pic src={img("knot")} style={{ left: "50%", marginLeft: u(-22), top: u(60), width: u(44) }} />
      <Elephant w={big ? 172 : 142} x={-6} bottom={24} />
      <Elephant w={big ? 172 : 142} x={-6} bottom={24} right />
      <Pic src={img("divider")} style={{ left: "50%", marginLeft: u(-75), bottom: u(54), width: u(150) }} />
    </>
  );
}

const PAPER = `url(${img("paper")}) 50% 0 / ${u(420)} ${u(420)} repeat, #fbf3e2`;
const BROCADE = `url(${img("brocade")}) 50% 0 / ${u(240)} ${u(240)} repeat, #760a22`;

export const gajaTraditional = sceneSkin({
  id: "gja",
  scene: (kind) => ({ background: kind === "cover" ? PAPER : BROCADE }),
  // The cover has no panel of its own: the garland arch is its frame.
  panel: (kind) => (kind === "cover" ? { top: 791, left: 279, right: 279, bottom: -10 } : { top: 80, left: 38, right: 38, bottom: 52 }),
  panelStyle: {
    path: "M0 140V24C0 14 14 12 24 10C36 8 44 5 50 0C56 5 64 8 76 10C86 12 100 14 100 24V140Z",
    fill: ["#fffaf0", "#fbf0da"],
    border: ["#f3d58a", "#b8862b", "#f6dd98", "#9d701c"],
    borderWidth: 6,
    keylines: [["#8c0b28", 1.2], ["#b8862b", 0.8, "1 4"]],
    shadow: "rgb(30 0 5 / 0.5)",
  },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: -791 + 148, side: -279 + 96, bottom: 0, fromPageBottom: 314 }
      : { top: 50, side: kind === "invitation" ? 30 : 26, bottom: 0, fromPageBottom: kind === "invitation" ? 214 : 180 },
  tokens: { title: "#8c0b28", text: "#3b0d14", name: "#8c0b28", label: "#8c0b28", labelInk: "#ffe9b8", rule: "#b8862b", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  Ornament: () => <RuleOrnament color="#b8862b" mark={<span style={{ width: u(7), height: u(7), borderRadius: "50%", background: "#8c0b28", boxShadow: `0 0 0 ${u(1.5)} #b8862b` }} />} />,
});
