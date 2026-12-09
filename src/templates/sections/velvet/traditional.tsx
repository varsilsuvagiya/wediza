import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { bandPanel, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";

/**
 * Velvet skin of the traditional kankotri: Raja Ravi Varma's paintings of Damayanti and the royal swan, Nala and
 * Damayanti (1890s-1900s, public domain via Wikimedia Commons) as the painted head of every page, and a cream panel with a
 * cusped crown edged in antique gold and wine velvet holding the text below.
 */
const A = (n: string) => `/templates/velvet/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "damayanti-swan", invitation: "damayanti-oleo", events: index % 2 ? "nala" : "vanavasa", family: "vanavasa", page: "damayanti-oleo" }[kind];
  return { src: A(pick), position: "50% 12%" };
}

export const velvetTraditional = sceneSkin({
  id: "vel",
  scene,
  wash: "linear-gradient(to bottom, transparent 30%, rgb(74 20 37 / 0.55))",
  panel: bandPanel(318, 196, 38, 28),
  panelStyle: { path: SHAPES.ogee, fill: ["#fbf5ea", "#f1e4cf"], border: ["#e8c98a", "#9c7a3a", "#f2dca6", "#86662c"], borderWidth: 5, keylines: [["#641D32", 1.2], ["#B99554", 0.7, "2 3"]], shadow: "rgb(40 5 15 / 0.55)" },
  inset: () => ({ top: 64, side: 24, bottom: 26 }),
  tokens: tk("#641D32", "#30231D", "#8a2a44", "#641D32", "#f7f0e4", "#B99554"),
  Ornament: () => <RuleOrnament color="#a8823e" mark={<span style={{ color: "#641D32", fontSize: u(11), lineHeight: 1 }}>❖</span>} />,
});
