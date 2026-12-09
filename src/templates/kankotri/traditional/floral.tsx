import type { TraditionalPageKind, TraditionalTokens } from "./skin";
import { RuleOrnament, sceneSkin, Sprays, u, type PanelStyle, type Spray } from "./scene";

/**
 * Builder for botanical skins: a painted paper ground in the template's palette, a panel in the template's shape, and
 * hand-coloured botanical plates (public domain, papers removed) growing up from the foot of the page and hanging from its
 * head, the way garden florals frame a printed kankotri. The pairs of sprays change from page to page.
 */
export type FloralSpec = {
  id: string;
  paper: string;
  /** Cut-out sprays: `foot` grow from the bottom corners, `head` hang from the top corners (cycled per page). */
  foot: string[];
  head: string[];
  footWidth?: number;
  headWidth?: number;
  panelStyle: PanelStyle;
  tokens: TraditionalTokens;
  ornament: { color: string; mark?: string; markColor?: string };
  /** Spray shadow colour. */
  shadow?: string;
  /** Leave the head sprays off (a quieter card). */
  noHead?: boolean;
};

export function floralSkin(f: FloralSpec) {
  const fw = (f.footWidth ?? 220) * 1.3;
  const hw = (f.headWidth ?? 180) * 1.2;
  const pick = (list: string[], i: number) => list[i % list.length];
  const sprays = (kind: TraditionalPageKind, index: number): Spray[] => {
    const n = (kind === "cover" ? 0 : kind === "invitation" ? 1 : kind === "events" ? 2 + index : kind === "family" ? 4 + index : 6 + index) * 2;
    const foot: Spray[] = [
      { src: pick(f.foot, n), corner: "bl", w: fw, x: -fw * 0.34, y: -fw * 0.2, rot: 6 },
      { src: pick(f.foot, n + 1), corner: "br", w: fw, x: -fw * 0.34, y: -fw * 0.2, rot: -6, flip: true },
    ];
    const head: Spray[] = f.noHead
      ? []
      : [
          { src: pick(f.head, n), corner: "tl", w: hw, x: -hw * 0.32, y: -hw * 0.38, rot: 155 },
          { src: pick(f.head, n + 1), corner: "tr", w: hw, x: -hw * 0.32, y: -hw * 0.38, rot: -155, flip: true },
        ];
    return [...head, ...foot];
  };
  const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 70, left: 72, right: 72, bottom: 96 } : { top: 50, left: 56, right: 56, bottom: 60 });
  return sceneSkin({
    id: f.id,
    scene: () => ({ background: f.paper }),
    panel,
    panelStyle: f.panelStyle,
    front: (kind, index) => <Sprays items={sprays(kind, index)} shadow={f.shadow ?? "rgb(60 40 30 / 0.18)"} />,
    inset: (kind) => (kind === "cover" ? { top: 74, side: 26, bottom: 0, fromPageBottom: 200 } : { top: 58, side: 24, bottom: 0, fromPageBottom: 150 }),
    tokens: f.tokens,
    Ornament: () => (
      <RuleOrnament color={f.ornament.color} mark={f.ornament.mark ? <span style={{ color: f.ornament.markColor ?? f.ornament.color, fontSize: u(12), lineHeight: 1 }}>{f.ornament.mark}</span> : undefined} />
    ),
  });
}

/** Common panel outlines (100 × 140 box). */
export const SHAPES = {
  round: "M0 140V42C0 18 22 6 50 6C78 6 100 18 100 42V140Z",
  ogee: "M0 140V34C0 24 10 19 20 17C26 16 30 13 33 9C36 12 40 12 42 9C44 5 47 3 50 0C53 3 56 5 58 9C60 12 64 12 67 9C70 13 74 16 80 17C90 19 100 24 100 34V140Z",
  pointed: "M0 140V44C0 20 30 6 50 0C70 6 100 20 100 44V140Z",
  scallop: "M0 140V30Q0 22 8 20Q12 10 22 12Q28 4 38 7Q44 0 50 0Q56 0 62 7Q72 4 78 12Q88 10 92 20Q100 22 100 30V140Z",
  rect: "M0 0H100V140H0Z",
  notched: "M8 0H92L100 8V132L92 140H8L0 132V8Z",
};
