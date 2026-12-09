import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";

/**
 * Glasshouse skin of the traditional kankotri: the website's painted conservatory on every page (the glasshouse among its
 * trees by day and at golden hour, the green walk inside, the glazed dome overhead), and an ivory panel shaped like the
 * glasshouse's own pointed bay, edged in deep green with a brass keyline, holding the text.
 */
const ART = "/templates/glasshouse";

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "golden", invitation: "exterior", events: index % 2 ? "golden" : "interior", family: "interior", page: index % 2 ? "exterior" : "ceiling" }[kind];
  return { src: `${ART}/${pick}.webp`, position: "50% 60%" };
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 70, left: 66, right: 66, bottom: 70 } : { top: 44, left: 50, right: 50, bottom: 50 });

export const glasshouseTraditional = sceneSkin({
  id: "gh",
  scene,
  panel,
  panelStyle: {
    path: "M0 140V44C0 20 30 6 50 0C70 6 100 20 100 44V140Z",
    fill: ["#fffef8", "#f1eddf"],
    border: ["#2c5a45", "#173A2D", "#3f6f57", "#173A2D"],
    borderWidth: 5,
    keylines: [["#CBB486", 1.2], ["#788B64", 0.7, "2 3"]],
    shadow: "rgb(10 40 25 / 0.4)",
  },
  inset: (kind) => (kind === "cover" ? { top: 110, side: 26, bottom: 34 } : { top: 92, side: 24, bottom: 30 }),
  tokens: () => ({
    title: "#173A2D",
    text: "#244B3A",
    name: "#2c6a4c",
    label: "#173A2D",
    labelInk: "#F8F5EC",
    rule: "#CBB486",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  }),
  Ornament: () => <RuleOrnament color="#a8915c" mark={<span style={{ color: "#788B64", fontSize: u(11), lineHeight: 1 }}>❦</span>} />,
});
