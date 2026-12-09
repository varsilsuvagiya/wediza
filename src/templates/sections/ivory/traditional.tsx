import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Ivory skin of the traditional kankotri: warm ivory paper with a champagne bloom, a cusped Mughal arch edged in foil
 * gold, and Blanco's hand-coloured sacred lotus (Flora de Filipinas, 1880s, public domain via Wikimedia Commons, paper
 * removed) rising from the foot of the page on both sides.
 */
const LOTUS = "/templates/ivory/kankotri/lotus.webp";
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

export const ivoryTraditional = floralSkin({
  id: "ivo",
  paper: "radial-gradient(70% 50% at 50% 0%, rgb(239 231 216 / 0.9), transparent 70%), radial-gradient(60% 40% at 50% 100%, rgb(222 205 170 / 0.55), transparent 70%), #f7f3ea",
  foot: [LOTUS],
  head: [LOTUS],
  footWidth: 210,
  noHead: true,
  panelStyle: { path: SHAPES.ogee, fill: ["#fffdf8", "#f5efe2"], border: ["#efdcae", "#a88b54", "#f6e7c2", "#8e723f"], borderWidth: 4.5, keylines: [["#C6A66A", 1], ["#A88B54", 0.6, "2 3"]], shadow: "rgb(90 70 40 / 0.22)" },
  tokens: tk("#7a5f2e", "#292722", "#a8466a", "#A88B54", "#fffdf8", "#C6A66A"),
  ornament: { color: "#b8995c", mark: "✾", markColor: "#c86a8a" },
});
