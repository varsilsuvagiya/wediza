import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Cathedral skin of the traditional kankotri: the website's black-and-white editorial look. Grey-white paper, a tall white
 * pointed-arch panel with a black double rule, and Redouté's roses (CC0 / public domain, papers removed) in monochrome
 * at the corners, with the gold wax seal in the crown.
 */
const A = (n: number) => `/templates/cathedral/kankotri/rose-${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

export const cathedralTraditional = floralSkin({
  id: "cat",
  paper: "radial-gradient(70% 50% at 50% 30%, #ffffff, #e9e9e9 80%)",
  foot: [A(5), A(3)],
  head: [A(3), A(5)],
  footWidth: 220,
  headWidth: 170,
  panelStyle: { path: SHAPES.pointed, fill: ["#ffffff", "#f7f7f7"], border: ["#020202"], borderWidth: 2.5, keylines: [["#020202", 0.8], ["#d4af37", 0.8]], shadow: "rgb(0 0 0 / 0.25)" },
  tokens: tk("#020202", "#2b2b2b", "#020202", "#020202", "#ffffff", "#9a9a9a"),
  ornament: { color: "#020202" },
  shadow: "rgb(0 0 0 / 0.25)",
});
