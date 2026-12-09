import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { ARCH } from "./art";

/**
 * Emerald Mahal skin of the traditional kankotri: the Mughal court paintings of a wedding, "The marriage procession of Dara
 * Shikoh" (c. 1740-50), a prince and ladies in a palace garden and a garden pavilion (public domain via Wikimedia Commons)
 * fill every page, and the website's ivory pointed arch with its emerald and champagne-gold edge stands in them.
 */
const A = (n: string) => `/templates/emerald/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "procession", invitation: "pavilion", events: index % 2 ? "garden" : "procession", family: "pavilion", page: "garden" }[kind];
  return { src: A(pick), position: "50% 40%" };
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 120, left: 62, right: 62, bottom: 40 } : { top: 40, left: 52, right: 52, bottom: 40 });

export const emeraldTraditional = sceneSkin({
  id: "emr",
  scene,
  wash: "rgb(6 78 59 / 0.12)",
  panel,
  panelStyle: { path: ARCH, fill: ["#fffcf5", "#f4ecdb"], border: ["#0b6b50", "#064E3B", "#0f7a5c", "#064E3B"], borderWidth: 6, keylines: [["#D6B46A", 1.4], ["#B89A58", 0.6, "2 3"]], shadow: "rgb(0 30 20 / 0.5)" },
  inset: (kind) => ({ top: kind === "cover" ? 130 : 128, side: 26, bottom: 34 }),
  tokens: tk("#064E3B", "#252820", "#0b6b50", "#064E3B", "#F8F3E8", "#B89A58"),
  Ornament: () => <RuleOrnament color="#C9A85E" mark={<span style={{ color: "#064E3B", fontSize: u(11), lineHeight: 1 }}>✿</span>} />,
});
