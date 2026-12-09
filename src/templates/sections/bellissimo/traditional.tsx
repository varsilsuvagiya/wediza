import { floralSkin, SHAPES } from "../../kankotri/traditional/floral";

/**
 * Bellissimo skin of the traditional kankotri: the hero's deep navy with its faint floral linework, a lilac panel with
 * notched corners in gold foil, and Redouté's roses (CC0 / public domain, papers removed) with the website's own bouquet
 * framing it from the corners.
 */
const R = (n: number) => `/templates/bellissimo/kankotri/rose-${n}.webp`;
const tk = { title: "#112a46", text: "#1f3a5c", name: "#8c6a14", label: "#112a46", labelInk: "#f5f1fd", rule: "#b38728", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" };

export const bellissimoTraditional = floralSkin({
  id: "bel",
  paper: "linear-gradient(rgb(17 42 70 / 0.9), rgb(17 42 70 / 0.9)), url(/templates/bellissimo/floral.webp) center / 70% repeat, #112a46",
  foot: [R(5), "/templates/bellissimo/bouquet.webp", R(2), R(6)],
  head: [R(4), R(6)],
  footWidth: 220,
  headWidth: 180,
  panelStyle: { path: SHAPES.notched, fill: ["#f5f1fd", "#ddd3f0"], border: ["#bf953f", "#fcf6ba", "#b38728", "#fbf5b7", "#aa771c"], borderWidth: 4, keylines: [["#b38728", 1], ["#112a46", 0.5, "2 3"]], shadow: "rgb(0 0 0 / 0.5)" },
  tokens: tk,
  ornament: { color: "#b38728", mark: "♡", markColor: "#8c6a14" },
  shadow: "rgb(0 0 0 / 0.45)",
});
