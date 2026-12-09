import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";

/**
 * Terra skin of the traditional kankotri: the website's painted terracotta courtyard on every page (the arcade of arches,
 * the open arch onto the dunes at golden hour, the pot with its dry stems), and a plaster panel with a round arched head,
 * edged in terracotta and olive like the website's walls, holding the text.
 */
const ART = "/templates/terra";

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "golden", invitation: "arcade", events: index % 2 ? "arch" : "detail", family: "arcade", page: index % 2 ? "golden" : "arch" }[kind];
  const position = pick === "arcade" ? "38% 50%" : pick === "golden" || pick === "arch" ? "32% 50%" : "50% 50%";
  return { src: `${ART}/${pick}.webp`, position };
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 50, left: 64, right: 64, bottom: 60 } : { top: 40, left: 50, right: 50, bottom: 46 });

export const terraTraditional = sceneSkin({
  id: "ter",
  scene,
  panel,
  panelStyle: {
    path: "M0 140V50A50 36 0 0 1 100 50V140Z",
    fill: ["#fbf6ee", "#efe3d0"],
    border: ["#c97a5c", "#9e4f35", "#d48b6c", "#8f452e"],
    borderWidth: 5,
    keylines: [["#73785A", 1], ["#D9C2A0", 0.8]],
    shadow: "rgb(80 35 15 / 0.4)",
  },
  inset: (kind) => (kind === "cover" ? { top: 120, side: 26, bottom: 36 } : { top: 100, side: 24, bottom: 30 }),
  tokens: () => ({
    title: "#9e4f35",
    text: "#48352C",
    name: "#B76549",
    label: "#B76549",
    labelInk: "#F7F1E7",
    rule: "#73785A",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  }),
  Ornament: () => <RuleOrnament color="#B76549" mark={<span style={{ width: u(7), height: u(7), borderRadius: "50% 50% 0 0", border: `${u(1.2)} solid #73785A`, display: "block" }} />} />,
});
