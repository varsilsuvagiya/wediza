import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Sage skin of the traditional kankotri: linen paper in sage and oat, a round-arched ivory panel edged in sage and gold,
 * and hand-coloured eucalyptus and olive branches from Köhler's Medizinal-Pflanzen (1887, public domain via Wikimedia
 * Commons, papers removed) growing in from the corners.
 */
const A = (n: string) => `/templates/sage/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

export const sageTraditional = floralSkin({
  id: "sag",
  paper: "radial-gradient(60% 45% at 10% 8%, rgb(198 210 192 / 0.7), transparent 70%), radial-gradient(60% 45% at 92% 94%, rgb(198 210 192 / 0.7), transparent 70%), url(/templates/sage/linen.webp) center / 60% repeat, #f6f3ea",
  foot: [A("eucalyptus"), A("olive")],
  head: [A("olive"), A("eucalyptus")],
  footWidth: 200,
  headWidth: 170,
  panelStyle: { path: SHAPES.round, fill: ["#fdfbf5", "#f1ede2"], border: ["#d8c79e", "#9a8a5c", "#e6d8b2", "#7f7048"], borderWidth: 4, keylines: [["#667B68", 1], ["#C6AE82", 0.7, "2 3"]], shadow: "rgb(60 70 55 / 0.25)" },
  tokens: tk("#4c5f4e", "#3E433D", "#667B68", "#667B68", "#faf8f1", "#C6AE82"),
  ornament: { color: "#a8946a", mark: "❦", markColor: "#667B68" },
});
