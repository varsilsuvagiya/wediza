import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";

/**
 * Lavender skin of the traditional kankotri: the website's painted Provence evening on every page (the path through the
 * field at moonrise on the cover, the open field, the close-up of the stems, the moonlit night), a soft round-topped ivory
 * panel with a gold and lilac border standing in it, and the website's foreground lavender bushes growing in front of the
 * panel's foot, as the figures and plants do on a printed card.
 */
const ART = "/templates/lavender";

function scene(kind: TraditionalPageKind, index: number) {
  const pick = { cover: "path", invitation: "field", events: index % 2 ? "night" : "closeup", family: "field", page: index % 2 ? "path" : "night" }[kind];
  return { src: `${ART}/${pick}.webp`, position: "50% 40%" };
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 54, left: 60, right: 60, bottom: 96 } : { top: 40, left: 48, right: 48, bottom: 70 });

export const lavenderTraditional = sceneSkin({
  id: "lav",
  scene,
  panel,
  panelStyle: {
    path: "M0 140V46C0 20 22 8 38 6Q50 0 62 6C78 8 100 20 100 46V140Z",
    fill: ["#fffdf8", "#f1eaf6"],
    border: ["#e9d39b", "#b8913f", "#f4e2ad", "#9c7a35"],
    borderWidth: 4,
    keylines: [["#76549C", 1], ["#BCA4DA", 0.8, "2 3"]],
    shadow: "rgb(30 12 50 / 0.45)",
  },
  front: () => <Pic src={`${ART}/layer-fore.webp`} style={{ left: "-35%", width: "170%", bottom: u(-36) }} />,
  inset: (kind) => (kind === "cover" ? { top: 80, side: 24, bottom: 0, fromPageBottom: 196 } : { top: 66, side: 24, bottom: 0, fromPageBottom: 168 }),
  tokens: () => ({
    title: "#5b3a85",
    text: "#342544",
    name: "#76549C",
    label: "#76549C",
    labelInk: "#fbf7f0",
    rule: "#c9a85a",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  }),
  Ornament: () => <RuleOrnament color="#b8913f" mark={<span style={{ color: "#76549C", fontSize: u(11), lineHeight: 1 }}>❀</span>} />,
});
