import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Mandvo skin of the traditional kankotri: the mandap of the house courtyard. Banana stems tied with marigold, the yellow
 * canopy and mango-leaf toran above, the swept earth floor with stacked pots, the rangoli chowk and its kalash below.
 */

const ART = "/templates/mandvo";
const u = (n: number) => `calc(${n} * var(--k-u))`;

function Img({ f, style }: { f: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`${ART}/${f}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", maxWidth: "none", ...style }} />;
}

const band = (f: string, w: number, h: number, top: number): CSSProperties => ({ position: "absolute", left: 0, right: 0, top: u(top), height: u(h), background: `url("${ART}/${f}.webp") 50% 0 / ${u(w)} ${u(h)} repeat-x` });

/** The stems; `w` is the picture's width (the trunk stands at its middle), `x` where the trunk goes from the edge. */
function Stems({ w, x }: { w: number; x: number }) {
  const h = (w * 760) / 170;
  return (
    <>
      <Img f="post-510" style={{ left: u(x - w / 2), bottom: u(30), width: u(w), height: u(h) }} />
      <Img f="post-510" style={{ right: u(x - w / 2), bottom: u(30), width: u(w), height: u(h), transform: "scaleX(-1)" }} />
    </>
  );
}

function Sky() {
  return <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #fffdf2, #fdf5dc 65%, #f1ebc4)" }} />;
}

function Top({ small }: { small?: boolean }) {
  const k = small ? 0.72 : 1;
  return (
    <>
      <div style={band("canopy", 390 * k, 100 * k, 0)} />
      <div style={band("toran", 340 * k, 96 * k, 46 * k)} />
    </>
  );
}

function Ground({ h }: { h: number }) {
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(h), background: `url("${ART}/ground.webp") 50% 0 / ${u((h * 390) / 180)} ${u(h)} repeat-x` }} />;
}

function Pots({ w, x, bottom }: { w: number; x: number; bottom: number }) {
  return (
    <>
      <Img f="pots" style={{ left: u(x), bottom: u(bottom), width: u(w) }} />
      <Img f="pots" style={{ right: u(x), bottom: u(bottom), width: u(w) }} />
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  if (kind === "cover")
    return (
      <>
        <Sky />
        <Ground h={150} />
        <Stems w={178} x={40} />
        <Top />
        <Img f="chowk-780" style={{ left: u(129), bottom: u(20), width: u(301) }} />
        <Pots w={80} x={44} bottom={64} />
      </>
    );
  const chowk = kind === "invitation" || (kind === "page" && index % 2 === 0);
  return (
    <>
      <Sky />
      <Ground h={chowk ? 112 : 94} />
      <Stems w={140} x={28} />
      <Top small />
      {chowk ? (
        <>
          <Img f="chowk-780" style={{ left: u(172), bottom: u(12), width: u(215) }} />
          <Pots w={52} x={44} bottom={46} />
        </>
      ) : kind === "events" ? (
        <>
          <Img f="ev-dhol-396" style={{ left: u(56), bottom: u(34), width: u(66) }} />
          <Img f="ev-mehndi-396" style={{ right: u(56), bottom: u(34), width: u(66) }} />
          <Img f="kalash-300" style={{ left: u(240), bottom: u(36), width: u(79) }} />
        </>
      ) : (
        <>
          <Pots w={60} x={50} bottom={38} />
          <Img f="kalash-300" style={{ left: u(234), bottom: u(36), width: u(91) }} />
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") return { top: 132, bottom: 176, left: 82, right: 82 };
  const chowk = kind === "invitation" || (kind === "page" && index % 2 === 0);
  const events = kind === "events";
  return { top: 108, bottom: chowk ? 138 : events ? 116 : 160, left: 78, right: 78 };
}

export const mandvoTraditional: TraditionalSkin = {
  tokens: {
    title: "#1f5c33",
    text: "#17361f",
    name: "#9c2f12",
    label: "#1f5c33",
    labelInk: "#ffefb0",
    rule: "#b08a1f",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-display)",
  },
  Art,
  window: windowFor,
  base: 13,
};
