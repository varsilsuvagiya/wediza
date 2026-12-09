import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";

/**
 * Midnight skin of the traditional kankotri: a starlit navy night. The cover carries the Tehri-Garhwal painting of Radha and
 * Krishna walking at night; on every page Radha and Krishna from the Walters "Radha's tryst" miniature (18th century, public
 * domain via Wikimedia Commons, black ground removed) stand at the foot of a cusped ivory arch edged in gold.
 */
const A = (n: string) => `/templates/midnight/kankotri/${n}.webp`;
const tk = (title: string, text: string, name: string, label: string, labelInk: string, rule: string) => ({ title, text, name, label, labelInk, rule, fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" });

const NIGHT =
  "radial-gradient(1px 1px at 12% 18%, #fff, transparent), radial-gradient(1px 1px at 82% 12%, #fff, transparent), radial-gradient(1.5px 1.5px at 30% 8%, #f5e9c8, transparent), radial-gradient(1px 1px at 65% 28%, #fff, transparent), radial-gradient(1px 1px at 90% 40%, #fff, transparent), radial-gradient(1px 1px at 8% 52%, #fff, transparent), radial-gradient(1.5px 1.5px at 48% 4%, #fff, transparent), radial-gradient(60% 40% at 50% 0%, #243B67, transparent 70%), linear-gradient(#0A1225, #101B35)";

function scene(kind: TraditionalPageKind) {
  return kind === "cover" ? { src: A("night-walk"), position: "50% 50%" } : { background: NIGHT };
}

const panel = (kind: TraditionalPageKind) => (kind === "cover" ? { top: 250, left: 60, right: 60, bottom: 40 } : { top: 40, left: 56, right: 56, bottom: 40 });

export const midnightTraditional = sceneSkin({
  id: "mid",
  scene,
  wash: undefined,
  panel,
  panelStyle: { path: SHAPES.ogee, fill: ["#fffaf0", "#f2e9d6"], border: ["#f1dc9c", "#b8964b", "#f6e6b4", "#9c7c36"], borderWidth: 5, keylines: [["#243B67", 1], ["#D6B66D", 0.7, "2 3"]], shadow: "rgb(0 0 0 / 0.6)" },
  front: () => (
    <>
      <Pic src={A("radha")} style={{ left: u(-6), bottom: u(4), width: u(128), filter: `drop-shadow(0 ${u(3)} ${u(5)} rgb(0 0 0 / 0.5))` }} />
      <Pic src={A("krishna")} style={{ right: u(-10), bottom: u(4), width: u(140), filter: `drop-shadow(0 ${u(3)} ${u(5)} rgb(0 0 0 / 0.5))` }} />
    </>
  ),
  inset: (kind) => (kind === "cover" ? { top: 80, side: 30, bottom: 0, fromPageBottom: 120 } : { top: 96, side: 28, bottom: 0, fromPageBottom: 120 }),
  tokens: tk("#1b2c52", "#25304a", "#9c7c36", "#243B67", "#F5F0E6", "#D6B66D"),
  Ornament: () => <RuleOrnament color="#b8964b" mark={<span style={{ color: "#243B67", fontSize: u(11), lineHeight: 1 }}>☾</span>} />,
});
