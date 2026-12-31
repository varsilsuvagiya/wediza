import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { AGNI_ART } from "./art";

/**
 * Agni skin of the traditional kankotri: the sacred fire. Every page stands an ivory panel in the dark red glow under the
 * mango-leaf toran, with the lit havan kund at its foot, the seven sparks and the brass medallions of the ceremonies.
 */

const img = (name: string) => `${AGNI_ART}/${name}.webp`;
const SHADOW = `drop-shadow(0 ${u(4)} ${u(6)} rgb(10 0 0 / 0.55))`;

/** The brass havan kund with its fire, `w` wide, centred at the foot. */
function Kund({ w, bottom }: { w: number; bottom: number }) {
  const h = (w * 210) / 320;
  return (
    <div aria-hidden style={{ position: "absolute", left: "50%", marginLeft: u(-w / 2), bottom: u(bottom), width: u(w), height: u(h) }}>
      <Pic src={img("kund-960")} style={{ left: 0, bottom: 0, width: "100%", filter: SHADOW }} />
      <Pic src={img("flame-540")} style={{ left: "21.875%", bottom: u(h * 0.6), width: "56.25%" }} />
    </div>
  );
}

/** The seven sparks of the seven vows, on an arc of width `w` whose ends sit `bottom` above the foot. */
function Sparks({ w, bottom, rise, size }: { w: number; bottom: number; rise: number; size: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const t = i / 6;
        return <Pic key={i} src={img("spark")} style={{ left: u(279.5 - w / 2 + w * t - size / 2), bottom: u(bottom + rise * 4 * t * (1 - t)), width: u(size) }} />;
      })}
    </>
  );
}

const medal = (name: string, side: "left" | "right", x: number, bottom: number, w: number) => <Pic src={img(`${name}-396`)} style={{ [side]: u(x), bottom: u(bottom), width: u(w), filter: SHADOW }} />;

const toran = (h: number) => <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(h), background: `url(${img("toran")}) 50% 0 / ${u((h * 390) / 58)} ${u(h)} repeat-x` }} />;
const edge = <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(30), background: `url(${img("edge")}) 50% 0 / ${u(487)} ${u(30)} repeat-x` }} />;

/** Medallions flanking the fire, by page. */
const PAIRS = [
  ["ev-kalash", "ev-diya"],
  ["ev-haldi", "ev-mehndi"],
  ["ev-sangeet", "ev-dhol"],
  ["ev-mandap", "ev-varmala"],
];

function front(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") {
    return (
      <>
        {edge}
        {medal("ev-kalash", "left", 14, 44, 112)}
        {medal("ev-diya", "right", 14, 44, 112)}
        {medal("ev-mandap", "left", 34, 172, 74)}
        {medal("ev-varmala", "right", 34, 172, 74)}
        <Kund w={278} bottom={28} />
        <Sparks w={392} bottom={206} rise={66} size={46} />
        {toran(86)}
      </>
    );
  }
  const n = (kind === "invitation" ? 0 : kind === "events" ? 1 + index : kind === "family" ? 3 + index : 2 + index) % PAIRS.length;
  const big = kind === "invitation";
  const [a, z] = PAIRS[n];
  return (
    <>
      {edge}
      {medal(a, "left", big ? 46 : 58, 36, big ? 96 : 84)}
      {medal(z, "right", big ? 46 : 58, 36, big ? 96 : 84)}
      <Kund w={big ? 160 : 132} bottom={22} />
      <Sparks w={big ? 400 : 370} bottom={big ? 100 : 90} rise={big ? 50 : 40} size={big ? 32 : 28} />
      {toran(74)}
    </>
  );
}

const GLOW = `url(${img("smoke")}) 50% 0 / ${u(390)} ${u(600)} repeat, radial-gradient(ellipse 110% 60% at 50% 85%, #a42a16 0, #5c1611 48%, #1e0d0a 100%)`;

export const agniTraditional = sceneSkin({
  id: "agn",
  scene: () => ({ background: GLOW }),
  panel: (kind) => (kind === "cover" ? { top: 74, left: 46, right: 46, bottom: 312 } : { top: 66, left: 34, right: 34, bottom: kind === "invitation" ? 172 : 146 }),
  panelStyle: {
    path: "M10 0H90L100 10V130L90 140H10L0 130V10Z",
    fill: ["#fffaee", "#fbeed2"],
    border: ["#f6dc8c", "#b8862b", "#f3d27c", "#96691c"],
    borderWidth: 6,
    keylines: [["#9e1b14", 1.2], ["#c4943a", 0.8, "1 4"]],
    shadow: "rgb(255 150 50 / 0.3)",
  },
  front,
  inset: (kind) => (kind === "cover" ? { top: 20, side: 26, bottom: 12 } : { top: 24, side: 28, bottom: 14 }),
  tokens: { title: "#9e1b14", text: "#2e130d", name: "#7d4d05", label: "#9e1b14", labelInk: "#ffe2a6", rule: "#c4943a", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  Ornament: () => <RuleOrnament color="#c4943a" mark={<Pic src={img("wick")} style={{ position: "static", width: u(16) }} />} />,
});
