import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";
import { corner, hands, mandala } from "./henna";

/**
 * Mehndi skin of the traditional kankotri: the deep henna cloth with its leaf garlands, the cream window in the gold and
 * mehndi arch with henna paisleys, the medallion on the cover and the two hennaed palms offered at the foot.
 * Sizes are reference px (1/559 of the page width; A4 is 559 x 791).
 */

const ART = "/templates/mehndi";
const u = (n: number) => `calc(${n} * var(--k-u))`;
const W = 559;
const H = 791;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
const Img = ({ src, style }: { src: string; style: CSSProperties }) => <img src={`${ART}/${src}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;

/** A repeating (or stretched) strip of one of the design's pictures. */
const Strip = ({ src, tile, style }: { src: string; tile: string; style: CSSProperties }) => <div aria-hidden style={{ position: "absolute", background: `url(${ART}/${src}.webp) 50% 0 / ${tile} repeat`, ...style }} />;

/** A picture centred on the page, `width` wide, standing `bottom` above the foot; `dx` shifts it from the middle. */
const Stand = ({ src, width, bottom, dx = 0, flip }: { src: string; width: number; bottom: number; dx?: number; flip?: boolean }) => (
  <Img src={src} style={{ left: u((W - width) / 2 + dx), bottom: u(bottom), width: u(width), transform: flip ? "scaleX(-1)" : undefined }} />
);

type Panel = { top: number; side: number; bottom: number };
const panelOf = (kind: TraditionalPageKind): Panel => (kind === "cover" ? { top: 40, side: 20, bottom: 50 } : { top: 40, side: 20, bottom: 42 });

/** Inside of the design's arched frame, as shares of its box (traced along the middle of its band). */
const ARCH = "polygon(3.5% 91.5%, 3.5% 39%, 7% 29%, 13% 21%, 21% 14%, 32% 9%, 50% 5%, 68% 9%, 79% 14%, 87% 21%, 93% 29%, 96.5% 39%, 96.5% 91.5%)";

/** The cream window of the card: the design's paper cut to the arch, with its own frame around it. */
function Arch({ p }: { p: Panel }) {
  const box: CSSProperties = { position: "absolute", top: u(p.top), left: u(p.side), width: u(W - 2 * p.side), height: u(H - p.top - p.bottom) };
  return (
    <div aria-hidden style={box}>
      <div style={{ position: "absolute", inset: 0, clipPath: ARCH, background: `url(${ART}/paper.webp) 50% 0 / ${u(419)} ${u(419)} repeat, #fbf1dc` }} />
      <img src={`${ART}/frame-840.webp`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}

const Henna = ({ box, art, style }: { box: string; art: string; style: CSSProperties }) => (
  <svg viewBox={box} aria-hidden focusable="false" style={{ position: "absolute", display: "block", overflow: "visible", ...style }} dangerouslySetInnerHTML={{ __html: art }} />
);

/** Paisleys on cream medallion quarters in the two head corners, over the cloth. */
function Corners({ size }: { size: number }) {
  return (
    <>
      {[false, true].map((right) => (
        <div key={String(right)} aria-hidden style={{ position: "absolute", top: 0, [right ? "right" : "left"]: 0, width: u(size), height: u(size), transform: right ? "scaleX(-1)" : undefined }}>
          <div style={{ position: "absolute", inset: 0, background: "#fbf1dc", borderRadius: "0 0 100% 0", boxShadow: `0 0 0 ${u(2)} #d8ad4a` }} />
          <Henna box="0 0 110 110" art={corner()} style={{ top: 0, left: 0, width: u(size * 0.92), height: u(size * 0.92) }} />
        </div>
      ))}
    </>
  );
}

/** The two palms, `width` wide, resting on the foot border. */
function Palms({ width, bottom, letters = ["", ""] }: { width: number; bottom: number; letters?: string[] }) {
  return <Henna box="0 0 390 240" art={hands(letters[0], letters[1])} style={{ left: u((W - width) / 2), bottom: u(bottom), width: u(width), height: u((width * 240) / 390) }} />;
}

function Sides({ src, width, bottom, x }: { src: string; width: number; bottom: number; x: number }) {
  return (
    <>
      <Img src={src} style={{ width: u(width), left: u(x), bottom: u(bottom) }} />
      <Img src={src} style={{ width: u(width), right: u(x), bottom: u(bottom) }} />
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const cover = kind === "cover";
  const p = panelOf(kind);
  return (
    <>
      <div aria-hidden style={{ position: "absolute", inset: 0, background: `url(${ART}/cloth.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #4f1d0d` }} />
      <Arch p={p} />
      <Corners size={cover ? 128 : 108} />
      <Strip src="toran" tile={`${u(390)} ${u(40)}`} style={{ left: 0, right: 0, top: u(2), height: u(40) }} />
      <Strip src="border-1170" tile={`${u(202)} ${u(52)}`} style={{ left: 0, right: 0, bottom: 0, height: u(52) }} />
      {cover && (
        <>
          <Henna box="0 0 390 390" art={mandala()} style={{ left: u((W - 436) / 2), top: u(122), width: u(436), height: u(436) }} />
          <Palms width={390} bottom={30} />
          <Sides src="ev-mehndi-396" width={92} bottom={46} x={8} />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Palms width={260} bottom={30} />
          <Sides src="ev-diya-396" width={84} bottom={44} x={24} />
        </>
      )}
      {kind === "events" && (
        <>
          <Palms width={190} bottom={30} />
          <Sides src={index % 2 ? "ev-sangeet-396" : "ev-mehndi-396"} width={92} bottom={34} x={28} />
        </>
      )}
      {kind === "family" && (
        <>
          <Palms width={190} bottom={30} />
          <Sides src="ev-kalash-396" width={92} bottom={34} x={28} />
        </>
      )}
      {kind === "page" && index % 2 === 0 && (
        <>
          <Henna box="0 0 390 390" art={mandala()} style={{ left: u((W - 190) / 2), bottom: u(14), width: u(190), height: u(190), opacity: 0.9 }} />
          <Stand src="ev-varmala-396" width={96} bottom={58} />
          <Sides src="ev-diya-396" width={92} bottom={40} x={24} />
        </>
      )}
      {kind === "page" && index % 2 === 1 && (
        <>
          <Palms width={220} bottom={30} />
          <Sides src="ev-varmala-396" width={92} bottom={34} x={28} />
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind) {
  const p = panelOf(kind);
  const w = W - 2 * p.side;
  const h = H - p.top - p.bottom;
  const side = p.side + w * 0.138;
  if (kind === "cover") return { top: 216, bottom: 312, left: 160, right: 160 };
  const top = p.top + h * (kind === "page" ? 0.165 : 0.125);
  const bottom = kind === "invitation" ? 202 : kind === "page" ? 196 : 158;
  return { top, bottom, left: side, right: side };
}

function Ornament() {
  return <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: "13em", height: "auto", margin: "0.1em 0", flexShrink: 0 }} />;
}

const DISPLAY = 'var(--w-font-display), "Noto Serif Gujarati", "Noto Serif Devanagari", serif';

export const mehndiTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#7a2e14",
    text: "#331a10",
    name: "#8a3414",
    label: "#4a5f1e",
    labelInk: "#fbf1dc",
    rule: "#b8872f",
    fontTitle: DISPLAY,
    fontText: 'var(--w-font-body), "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif',
    fontName: locale === "en" ? "var(--w-font-script)" : DISPLAY,
  }),
  Art,
  window: windowFor,
  base: 13,
  Ornament,
};
