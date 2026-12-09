import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { RuleOrnament, sceneSkin, Sprays, u, type Spray } from "../../kankotri/traditional/scene";

/**
 * Rose skin of the traditional kankotri: blush watercolour paper, a round-arched ivory panel edged in rose gold, and
 * hand-coloured rose sprays (Redouté's "Les Roses", 1817-24, public domain / CC0 via Wikimedia Commons, papers removed)
 * growing up from the foot of the page and hanging from its head, as the garden florals frame a printed card.
 */
const ART = "/templates/rose/kankotri";
const r = (n: number) => `${ART}/rose-${n}.webp`;

const PAPER =
  "radial-gradient(60% 40% at 15% 10%, rgb(242 196 200 / 0.55), transparent 70%), radial-gradient(55% 40% at 90% 92%, rgb(236 186 192 / 0.6), transparent 70%), radial-gradient(70% 50% at 85% 15%, rgb(214 226 205 / 0.45), transparent 70%), radial-gradient(70% 50% at 10% 85%, rgb(220 230 210 / 0.45), transparent 70%), #fbefe9";

function sprays(kind: TraditionalPageKind, index: number): Spray[] {
  const v = index % 2;
  const foot: Spray[] = [
    { src: r(v ? 6 : 5), corner: "bl", w: 215, x: -95, y: -60, rot: 8 },
    { src: r(v ? 5 : 2), corner: "br", w: 215, x: -95, y: -60, rot: -8, flip: true },
  ];
  const head: Spray[] = [
    { src: r(v ? 3 : 4), corner: "tl", w: 190, x: -60, y: -70, rot: 155 },
    { src: r(v ? 4 : 3), corner: "tr", w: 190, x: -60, y: -70, rot: -155, flip: true },
  ];
  if (kind === "cover") return [...head, ...foot, { src: r(6), corner: "bl", w: 210, x: 175, y: -110, rot: 0 }];
  if (kind === "family") return [head[0], foot[1]];
  return [...head, ...foot];
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 70, left: 72, right: 72, bottom: 110 } : { top: 50, left: 56, right: 56, bottom: 60 });

export const roseTraditional = sceneSkin({
  id: "rose",
  scene: () => ({ background: PAPER }),
  panel,
  panelStyle: {
    path: "M0 140V42C0 18 22 6 50 6C78 6 100 18 100 42V140Z",
    fill: ["#fffdfa", "#fbf0ea"],
    border: ["#ecc9a4", "#b98366", "#f3d6bb", "#a8705a"],
    borderWidth: 4,
    keylines: [["#C98791", 1], ["#A6AE98", 0.7, "2 3"]],
    shadow: "rgb(120 60 60 / 0.25)",
  },
  front: (kind, index) => <Sprays items={sprays(kind, index)} shadow="rgb(90 40 40 / 0.18)" />,
  inset: (kind) => (kind === "cover" ? { top: 70, side: 26, bottom: 0, fromPageBottom: 220 } : { top: 56, side: 24, bottom: 34 }),
  tokens: () => ({
    title: "#9c4a58",
    text: "#62434A",
    name: "#b45b6a",
    label: "#C98791",
    labelInk: "#ffffff",
    rule: "#D7B98A",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  }),
  Ornament: () => <RuleOrnament color="#c9a07a" mark={<span style={{ color: "#C98791", fontSize: u(12), lineHeight: 1 }}>❀</span>} />,
});
