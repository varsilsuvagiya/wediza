import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Gharcholu skin of the traditional kankotri: the red wedding sari with its woven gold squares (elephant, kalash, dancer,
 * lotus, peacock) round an ivory panel edged in gold and green, the tasselled green border above and the lotus border below,
 * with kalash, lamps, dhol and garlands standing on it.
 */

const ART = "/templates/gharcholu";
const u = (n: number) => `calc(${n} * var(--k-u))`;

function Img({ f, style }: { f: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`${ART}/${f}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", maxWidth: "none", filter: `drop-shadow(0 ${u(3)} ${u(4)} rgb(60 0 0 / .35))`, ...style }} />;
}

/** The woven cloth and the ivory panel; `side` is the width of the squares left showing. */
function Cloth({ side, top, bottom, cell = 56 }: { side: number; top: number; bottom: number; cell?: number }) {
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `url("/kankotri/print/gharcholu/squares.jpg") 50% ${u(40)} / ${u(cell * 5)} ${u(cell * 2)}, #a3150f` }} />
      <div style={{ position: "absolute", left: u(side), right: u(side), top: u(top), bottom: u(bottom), background: "radial-gradient(ellipse at 50% 40%, #fffaee, #fbf2df 70%, #f3e4c4)", border: `${u(3)} solid #c9a04a`, outline: `${u(5)} solid #1d6b43`, boxShadow: `0 0 0 ${u(7)} #d9b45f, 0 ${u(6)} ${u(18)} ${u(6)} rgb(50 0 0 / .45), inset 0 0 0 ${u(5)} #fbf2df, inset 0 0 0 ${u(6.2)} #b8862c` }} />
      {/* rosettes on the panel's corners */}
      {[
        [side, top],
        [559 - side, top],
        [side, 791 - bottom],
        [559 - side, 791 - bottom],
      ].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: u(x! - 11), top: u(y! - 11), width: u(22), height: u(22), borderRadius: "50%", background: "radial-gradient(circle, #c9165c 0 26%, #f7dc8c 29% 46%, #b8862c 49% 62%, #f1cf75 65%)", boxShadow: `0 ${u(2)} ${u(4)} rgb(0 0 0 / .35)` }} />
      ))}
    </>
  );
}

function Borders() {
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: u(64), background: `url("${ART}/top.webp") 50% 0 / ${u(357)} ${u(64)} repeat-x` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: u(62), background: `url("${ART}/border-1170.webp") 50% 100% / ${u(201)} ${u(62)} repeat-x` }} />
    </>
  );
}

const FOOT: Record<"invitation" | "events" | "family" | "page", [string, string][]> = {
  invitation: [["ev-diya-396", "ev-diya-396"]],
  events: [["ev-dhol-396", "ev-mehndi-396"]],
  family: [["ev-mandap-396", "ev-mandap-396"]],
  page: [["ev-varmala-396", "ev-sangeet-396"], ["ev-haldi-396", "ev-kalash-396"]],
};

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  if (kind === "cover")
    return (
      <>
        <Cloth side={76} top={80} bottom={140} cell={68} />
        <Borders />
        <Img f="crest-396" style={{ left: u(215), bottom: u(46), width: u(129) }} />
        <Img f="ev-diya-396" style={{ left: u(98), bottom: u(66), width: u(92) }} />
        <Img f="ev-diya-396" style={{ right: u(98), bottom: u(66), width: u(92) }} />
      </>
    );
  const [l, r] = FOOT[kind][index % FOOT[kind].length]!;
  return (
    <>
      <Cloth side={48} top={74} bottom={104} />
      <Borders />
      <Img f={l} style={{ left: u(62), bottom: u(52), width: u(84) }} />
      <Img f={r} style={{ right: u(62), bottom: u(52), width: u(84) }} />
      <Img f="crest-396" style={{ left: u(240), bottom: u(52), width: u(79) }} />
    </>
  );
}

function windowFor(kind: TraditionalPageKind) {
  if (kind === "cover") return { top: 96, bottom: 214, left: 92, right: 92 };
  return { top: 86, bottom: 162, left: 66, right: 66 };
}

export const gharcholuTraditional: TraditionalSkin = {
  tokens: {
    title: "#a3150f",
    text: "#2a0e0c",
    name: "#a3150f",
    label: "#1d6b43",
    labelInk: "#fff3cf",
    rule: "#b8862c",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  },
  Art,
  window: windowFor,
  base: 13,
};
