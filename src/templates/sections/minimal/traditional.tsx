import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Minimal skin of the traditional kankotri: white paper with the faintest warm wash, a fine-lined rectangle panel, and a
 * single hand-coloured olive branch (Köhler, 1887, public domain) at the foot of each side, so the card stays quiet.
 */
const A = (n: string) => `/templates/sage/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

export const minimalTraditional = floralSkin({
  id: "min",
  paper: "radial-gradient(70% 50% at 50% 100%, rgb(240 233 220 / 0.7), transparent 70%), #ffffff",
  foot: [A("olive"), A("eucalyptus")],
  head: [],
  footWidth: 170,
  noHead: true,
  panelStyle: { path: SHAPES.rect, fill: ["#ffffff", "#faf9f6"], border: ["#C6AD83"], borderWidth: 1.5, keylines: [["#EAE8E1", 0.8]], shadow: "rgb(0 0 0 / 0.08)" },
  tokens: tk("#171717", "#454545", "#8c7348", "#171717", "#ffffff", "#C6AD83"),
  ornament: { color: "#C6AD83" },
});
