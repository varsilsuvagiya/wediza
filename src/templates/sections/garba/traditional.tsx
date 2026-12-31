import { SHAPES } from "../../kankotri/traditional/floral";
import { RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Garba Nights skin of the traditional kankotri: the website's painted courtyards with peacocks, fountains and hanging
 * blossom on every page, a cream arch for the text, a marigold toran overhead and crossed dandiya at the foot.
 */
const A = "/templates/garba";
const F_D = `"GN Baloo Bhai 2", var(--wf-noto-serif-gujarati), var(--wf-hind), system-ui, sans-serif`;
const F_B = `"GN Manrope", var(--wf-hind-vadodara), var(--wf-hind), system-ui, sans-serif`;

const SCENES = ["palace-garden", "fountain-court", "peacock-arch", "arch-lights"];
const sceneOf = (kind: TraditionalPageKind, index: number) =>
  kind === "cover" ? 0 : kind === "invitation" ? 1 : kind === "events" ? 2 + index : kind === "family" ? index : 1 + index;

/** A marigold toran: swags of orange and yellow blooms with mango leaves at each tie. */
function Toran() {
  const n = 5;
  const sw = 559 / n;
  return (
    <svg aria-hidden viewBox="0 0 559 66" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: u(66) }}>
      {Array.from({ length: n }, (_, s) =>
        Array.from({ length: 13 }, (_, i) => (
          <circle key={`${s}-${i}`} cx={(s + i / 12) * sw} cy={9 + Math.sin((Math.PI * i) / 12) * 17} r={6.4} fill={i % 2 ? "#F2A413" : "#EC6A12"} stroke="#B4480A" strokeWidth={0.8} strokeDasharray="2 1.4" />
        )),
      )}
      {Array.from({ length: n + 1 }, (_, s) => (
        <g key={s} transform={`translate(${s * sw} 8)`}>
          {[-24, 0, 24].map((r) => (
            <path key={r} d="M0 0 C 9 12 8 28 0 40 C -8 28 -9 12 0 0 Z" fill="#3f7d3a" stroke="#24521f" strokeWidth={0.8} transform={`rotate(${r})`} />
          ))}
          <circle r={8} fill="#D6246E" />
          <circle r={3} fill="#fff3e3" />
        </g>
      ))}
    </svg>
  );
}

/** A pair of crossed dandiya sticks, striped, with tassels. */
function Dandiya({ side }: { side: "left" | "right" }) {
  const stick = (rot: number, a: string, b: string) => (
    <g transform={`rotate(${rot} 60 60)`}>
      <rect x={54} y={2} width={12} height={116} rx={6} fill={a} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={54} y={16 + i * 13} width={12} height={6} fill={b} />
      ))}
      <circle cx={60} cy={6} r={8} fill="#F2A413" />
      <path d="M60 116 l-9 20 M60 116 l0 22 M60 116 l9 20" stroke={a} strokeWidth={2.6} />
    </g>
  );
  return (
    <svg aria-hidden viewBox="-10 -10 140 160" style={{ position: "absolute", [side]: u(10), bottom: u(8), width: u(84), filter: "drop-shadow(0 3px 3px rgb(0 0 0 / 0.35))" }}>
      {stick(34, "#D6246E", "#FFD166")}
      {stick(-34, "#7A1B5C", "#F2A413")}
    </svg>
  );
}

export const garbaTraditional = sceneSkin({
  id: "gar",
  scene: (kind, index) => ({ src: `${A}/${SCENES[sceneOf(kind, index) % SCENES.length]}.webp`, position: "50% 8%" }),
  panel: (kind) =>
    kind === "cover" ? { top: 40, left: 58, right: 58, bottom: 290 } : kind === "invitation" ? { top: 42, left: 42, right: 42, bottom: 172 } : { top: 40, left: 36, right: 36, bottom: 140 },
  panelStyle: { path: SHAPES.ogee, fill: ["#fffaf0", "#fff0dc"], border: ["#F2A413", "#D6246E", "#F2A413", "#7A1B5C"], borderWidth: 6, keylines: [["#7A1B5C", 1], ["#D6246E", 1.4, "2 4"]], shadow: "rgb(59 11 46 / 0.4)" },
  front: () => (
    <>
      <Toran />
      <Dandiya side="left" />
      <Dandiya side="right" />
    </>
  ),
  inset: (kind) =>
    kind === "cover" ? { top: 62, side: 32, bottom: 16 } : kind === "invitation" ? { top: 70, side: 38, bottom: 24 } : { top: 68, side: 34, bottom: 26 },
  tokens: { title: "#7A1B5C", text: "#3B0B2E", name: "#C01E62", label: "#F2A413", labelInk: "#3B0B2E", rule: "#D6246E", fontTitle: F_D, fontText: F_B, fontName: F_D },
  base: 12.5,
  Ornament: () => <RuleOrnament color="#D6246E" />,
});
