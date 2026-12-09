import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";

/**
 * Patola skin of the traditional kankotri: painted pichwai temple hangings of Shrinathji's cows and the gopis (17th-19th
 * century, Metropolitan Museum CC0 and public domain via Wikimedia Commons) fill every page, and an ivory panel with notched
 * corners edged in patola red and turmeric gold stands in them.
 */
const A = (n: string) => `/templates/patola/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "pichwai-gopis", invitation: "pichwai-cows", events: index % 2 ? "pichwai-hanging" : "pichwai-cows", family: "pichwai-hanging", page: "pichwai-gopis" }[kind];
  return { src: A(pick), position: "50% 50%" };
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 90, left: 64, right: 64, bottom: 90 } : { top: 46, left: 50, right: 50, bottom: 46 });

export const patolaTraditional = sceneSkin({
  id: "pat",
  scene,
  panel,
  panelStyle: { path: SHAPES.notched, fill: ["#fffaf0", "#f7efe2"], border: ["#c22a3c", "#A11D33", "#d23a4c", "#8a1428"], borderWidth: 6, keylines: [["#D6A23A", 1.4], ["#2E7A4E", 0.7, "2 3"]], shadow: "rgb(40 10 10 / 0.5)" },
  inset: () => ({ top: 34, side: 26, bottom: 30 }),
  tokens: tk("#A11D33", "#1E2A4F", "#A11D33", "#A11D33", "#fffaf0", "#D6A23A"),
  Ornament: () => <RuleOrnament color="#D6A23A" mark={<span style={{ color: "#A11D33", fontSize: u(11), lineHeight: 1 }}>◆</span>} />,
});
