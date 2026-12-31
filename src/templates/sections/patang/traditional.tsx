import type { CSSProperties } from "react";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { PATANG_ART } from "./art";

/**
 * Patang skin of the traditional kankotri: the Uttarayan sky over the old city. Every page has the kite bunting, flying
 * kites on their strings and the roofs at the foot around a panel of kite paper; some pages turn to the dusk city with
 * sky lanterns.
 */

const img = (name: string) => `${PATANG_ART}/${name}.webp`;

const dusk = (kind: TraditionalPageKind, index: number) => (kind === "events" && index % 2 === 1) || (kind === "page" && index % 2 === 0) || (kind === "family" && index % 2 === 1);

const DAY = "linear-gradient(#7cc3ef 0, #bfe6fa 45%, #fdeccb 82%, #f8d9a8)";
const DUSK = "linear-gradient(#232a63 0, #5a3f86 40%, #d9678a 72%, #ffb56b)";

/** The kite pairs of the inner pages. */
const PAIRS: [string, string][] = [
  ["kite-red-540", "kite-teal-540"],
  ["kite-pink-540", "kite-green-540"],
  ["kite-violet-540", "kite-yellow-540"],
  ["kite-teal-540", "kite-pink-540"],
  ["kite-yellow-540", "kite-red-540"],
];

function Kite({ name, x, y, w, rot, right }: { name: string; x: number; y: number; w: number; rot: number; right?: boolean }) {
  return <Pic src={img(name)} style={{ [right ? "right" : "left"]: u(x), top: u(y), width: u(w), transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 ${u(3)} ${u(4)} rgb(20 40 70 / 0.3))` }} />;
}

/** Kite strings as one light drawing over the page. */
function Strings({ d, light }: { d: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 559 791" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", fill: "none", stroke: light ? "#f6e3c0" : "#31577a", strokeWidth: 0.9, opacity: 0.75 }}>
      <path d={d} />
    </svg>
  );
}

const roofs = (night: boolean, style: CSSProperties) => <Pic src={img(night ? "roofs-dusk-1170" : "roofs-1170")} style={{ left: 0, width: "100%", ...style }} />;

function front(kind: TraditionalPageKind, index: number) {
  const night = dusk(kind, index);
  const bunting = <Pic src={img("bunting")} style={{ left: 0, top: u(-2), width: "100%" }} />;
  if (kind === "cover") {
    return (
      <>
        <Strings d="M92 120C60 300 40 520 70 720M470 112C505 300 520 520 492 720M66 250C50 380 30 500 66 720" />
        {roofs(false, { bottom: 0 })}
        {bunting}
        <Kite name="kite-red-540" x={8} y={34} w={164} rot={-12} />
        <Kite name="kite-teal-540" x={10} y={30} w={148} rot={13} right />
        <Kite name="kite-yellow-540" x={176} y={46} w={64} rot={10} />
        <Kite name="kite-pink-540" x={170} y={70} w={70} rot={-14} right />
        <Kite name="kite-violet-540" x={256} y={40} w={48} rot={4} />
        <Kite name="kite-green-540" x={-18} y={272} w={82} rot={14} />
        <Kite name="kite-violet-540" x={-16} y={334} w={74} rot={-12} right />
        <Pic src={img("firki")} style={{ left: u(10), bottom: u(8), width: u(118), transform: "rotate(-8deg)" }} />
        <Pic src={img("firki")} style={{ right: u(10), bottom: u(8), width: u(118), transform: "scaleX(-1) rotate(-8deg)" }} />
      </>
    );
  }
  const [a, z] = PAIRS[((kind === "invitation" ? 0 : kind === "events" ? 1 : kind === "family" ? 3 : 2) + index) % PAIRS.length];
  const low = kind === "invitation" ? -34 : -62;
  return (
    <>
      <Strings light={night} d="M52 92C22 300 16 500 40 740M507 92C540 300 545 500 520 740" />
      {roofs(night, { bottom: u(low) })}
      {bunting}
      <Kite name={a} x={-14} y={30} w={104} rot={-14} />
      <Kite name={z} x={-14} y={30} w={104} rot={14} right />
      {night ? (
        <>
          <Pic src={img("lantern")} style={{ left: u(0), top: u(250), width: u(50) }} />
          <Pic src={img("lantern")} style={{ right: u(2), top: u(390), width: u(44) }} />
          <Pic src={img("lantern")} style={{ right: u(6), top: u(170), width: u(32) }} />
          <Pic src={img("lantern")} style={{ left: u(6), top: u(470), width: u(34) }} />
        </>
      ) : (
        <>
          <Kite name={z} x={-6} y={300} w={52} rot={12} />
          <Kite name={a} x={-6} y={420} w={48} rot={-12} right />
        </>
      )}
      <Pic src={img("firki")} style={{ [index % 2 ? "right" : "left"]: u(8), bottom: u(6), width: u(96), transform: index % 2 ? "scaleX(-1)" : undefined }} />
    </>
  );
}

export const patangTraditional = sceneSkin({
  id: "ptg",
  scene: (kind, index) => ({ background: `url(${img("flock")}) 50% 0 / ${u(420)} ${u(420)} repeat, ${dusk(kind, index) ? DUSK : DAY}` }),
  panel: (kind) => (kind === "cover" ? { top: 158, left: 46, right: 46, bottom: 184 } : { top: 92, left: 40, right: 40, bottom: kind === "invitation" ? 138 : 112 }),
  panelStyle: {
    path: "M0 140V16Q0 10 8 9Q30 0 50 0Q70 0 92 9Q100 10 100 16V140Z",
    fill: ["#fffdf6", "#fdf2da"],
    border: ["#e23b2b", "#ffb000", "#0f8f96", "#e8488f"],
    borderWidth: 6,
    keylines: [["#c4933c", 1], ["#0a5f69", 0.8, "1 4"]],
    shadow: "rgb(20 40 70 / 0.35)",
  },
  front,
  inset: (kind) => (kind === "cover" ? { top: 30, side: 26, bottom: 24 } : { top: 30, side: 24, bottom: 20 }),
  tokens: { title: "#a81f17", text: "#14304f", name: "#a0170f", label: "#0a5f69", labelInk: "#fffaf0", rule: "#c4933c", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  Ornament: () => <RuleOrnament color="#c4933c" mark={<span style={{ width: u(9), height: u(11), background: "linear-gradient(90deg,#c62a1f 50%,#ffb000 50%)", clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)" }} />} />,
});
