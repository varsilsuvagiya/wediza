import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Peony skin of the traditional kankotri: blush cream paper, a scalloped ivory panel with a gilt edge, the website's own
 * painted peonies with Redouté's tree peonies (1812-17, public domain via Wikimedia Commons, papers removed) framing it.
 */
const W = "/templates/peony";
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

export const peonyTraditional = floralSkin({
  id: "peo",
  paper: "radial-gradient(60% 45% at 10% 6%, rgb(244 205 210 / 0.65), transparent 70%), radial-gradient(60% 45% at 92% 96%, rgb(244 205 210 / 0.65), transparent 70%), radial-gradient(60% 45% at 90% 10%, rgb(214 222 200 / 0.5), transparent 70%), #fff6ee",
  foot: [`${W}/kankotri/peony-1.webp`, `${W}/kankotri/peony-0.webp`, `${W}/peony-bloom.webp`, `${W}/kankotri/peony-2.webp`],
  head: [`${W}/peony-top.webp`, `${W}/peony-half.webp`, `${W}/peony-bud.webp`],
  footWidth: 230,
  headWidth: 150,
  panelStyle: { path: SHAPES.scallop, fill: ["#fffdf9", "#fdf1ea"], border: ["#efd3a5", "#b98f52", "#f5e0bc", "#a37a42"], borderWidth: 4, keylines: [["#D994A5", 1], ["#9BAA91", 0.7, "2 3"]], shadow: "rgb(117 73 87 / 0.25)" },
  tokens: tk("#9a4f65", "#754957", "#c0607a", "#D994A5", "#ffffff", "#D6B47C"),
  ornament: { color: "#c9a06a", mark: "❀", markColor: "#D994A5" },
});
