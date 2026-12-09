import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { bandPanel, RuleOrnament, sceneSkin } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";

/**
 * Times skin of the traditional kankotri: the newspaper look. Each page leads with a sepia "press plate" of an Indian court
 * painting (a Kangra Radha-Krishna, the boat of love, the marriage procession of Dara Shikoh; public domain / CC0 via
 * Wikimedia Commons), and the text sits below it on newsprint inside a ruled column frame.
 */
const A = (n: string) => `/templates/times/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "kangra", invitation: "boat", events: index % 2 ? "boat" : "procession", family: "procession", page: "kangra" }[kind];
  return { src: A(pick), position: "50% 22%" };
}

export const timesTraditional = sceneSkin({
  id: "tim",
  scene,
  wash: "linear-gradient(to bottom, rgb(244 236 220 / 0.1), rgb(244 236 220 / 0.25))",
  panel: bandPanel(300, 190, 30, 26),
  panelStyle: { path: SHAPES.rect, fill: ["#f6f0e2", "#ece3cf"], border: ["#1d1a16"], borderWidth: 3, keylines: [["#1d1a16", 0.8], ["#1d1a16", 0.4]], shadow: "rgb(0 0 0 / 0.4)" },
  inset: () => ({ top: 30, side: 24, bottom: 24 }),
  tokens: tk("#1d1a16", "#2a241d", "#8b1e1e", "#1d1a16", "#f6f0e2", "#6b5f4c"),
  Ornament: () => <RuleOrnament color="#1d1a16" width="40%" />,
});
