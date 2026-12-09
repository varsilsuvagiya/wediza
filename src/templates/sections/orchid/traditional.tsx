import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Orchid skin of the traditional kankotri: soft sage-and-ivory paper, a pointed ivory panel with a brass edge, and the
 * great hand-coloured orchid plates of Linden's "Lindenia" and Sander's "Reichenbachia" (1880s-1900s, public domain via
 * Wikimedia Commons, papers removed) framing it from the corners.
 */
const A = (n: number) => `/templates/orchid/kankotri/orchid-${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

export const orchidTraditional = floralSkin({
  id: "orc",
  paper: "radial-gradient(60% 45% at 12% 8%, rgb(214 222 205 / 0.7), transparent 70%), radial-gradient(60% 45% at 90% 95%, rgb(232 214 200 / 0.7), transparent 70%), #fbf9f2",
  foot: [A(5), A(1), A(3), A(5), A(1), A(3)],
  head: [A(3), A(1)],
  footWidth: 230,
  headWidth: 200,
  panelStyle: { path: SHAPES.pointed, fill: ["#fffefa", "#f5f2ea"], border: ["#e6d3a6", "#a98a4e", "#efe0b8", "#94783e"], borderWidth: 4, keylines: [["#687B69", 1], ["#A8B5A0", 0.7, "2 3"]], shadow: "rgb(60 70 50 / 0.25)" },
  tokens: tk("#4f6350", "#343630", "#8a4a5c", "#687B69", "#fffefa", "#D5C19A"),
  ornament: { color: "#b39a62", mark: "✿", markColor: "#8a4a5c" },
});
