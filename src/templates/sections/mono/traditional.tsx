import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { RuleOrnament, sceneSkin } from "../../kankotri/traditional/scene";

/**
 * Mono skin of the traditional kankotri: the website's black-and-white film stills on every page (the couple silhouetted in
 * the bright doorway, the couple in the spotlit hall, the staircase, the window light on the floor), and a white panel with
 * a black double rule, like a title card, holding the text. On the cover and the invitation the panel stops above the couple.
 */
const ART = "/templates/mono";

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "doorway", invitation: "hall", events: index % 2 ? "window" : "stairs", family: "stairs", page: index % 2 ? "window" : "hall" }[kind];
  return { src: `${ART}/${pick}.webp`, position: pick === "doorway" ? "46% 50%" : pick === "hall" ? "57% 50%" : "50% 50%" };
}

const panel = (kind: TraditionalPageKind) =>
  kind === "cover" ? { top: 40, left: 56, right: 56, bottom: 330 } : kind === "invitation" ? { top: 34, left: 40, right: 40, bottom: 250 } : { top: 40, left: 44, right: 44, bottom: 44 };

export const monoTraditional = sceneSkin({
  id: "mono",
  scene,
  panel,
  panelStyle: {
    path: "M0 0H100V140H0Z",
    fill: ["#ffffff", "#f3f0e9"],
    border: ["#080808"],
    borderWidth: 2.5,
    keylines: [["#080808", 0.8], ["#A7A7A7", 0.6]],
    shadow: "rgb(0 0 0 / 0.6)",
  },
  inset: () => ({ top: 30, side: 26, bottom: 26 }),
  tokens: () => ({
    title: "#080808",
    text: "#202020",
    name: "#080808",
    label: "#080808",
    labelInk: "#ffffff",
    rule: "#7a7a7a",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  }),
  Ornament: () => <RuleOrnament color="#080808" width="38%" />,
});
