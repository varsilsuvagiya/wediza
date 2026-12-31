import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Varghodo skin of the traditional kankotri: the starry night under the gateway arch and its two lanterns, a cream window in
 * the gold and vermilion arch, and the procession (ghodi, dhol, shehnai, kalash bearer) walking the marigold road below.
 * Sizes are reference px (1/559 of the page width; A4 is 559 x 791).
 */

const ART = "/templates/varghodo";
const u = (n: number) => `calc(${n} * var(--k-u))`;
const W = 559;
const H = 791;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
const Img = ({ src, style }: { src: string; style: CSSProperties }) => <img src={`${ART}/${src}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;

/** A repeating (or stretched) strip of one of the design's pictures. */
const Strip = ({ src, tile, style }: { src: string; tile: string; style: CSSProperties }) => <div aria-hidden style={{ position: "absolute", background: `url(${ART}/${src}.webp) 50% 0 / ${tile} repeat`, ...style }} />;


type Panel = { top: number; side: number; bottom: number };
const panelOf = (kind: TraditionalPageKind): Panel => (kind === "cover" ? { top: 74, side: 34, bottom: 70 } : { top: 58, side: 24, bottom: 58 });

/** Inside of the design's arched frame, as shares of its box (traced along the middle of its band). */
const ARCH = "polygon(3.5% 91.5%, 3.5% 39%, 7% 29%, 13% 21%, 21% 14%, 32% 9%, 50% 5%, 68% 9%, 79% 14%, 87% 21%, 93% 29%, 96.5% 39%, 96.5% 91.5%)";

/** The cream window of the card: the design's paper cut to the arch, with its own frame around it. */
function Arch({ p }: { p: Panel }) {
  const box: CSSProperties = { position: "absolute", top: u(p.top), left: u(p.side), width: u(W - 2 * p.side), height: u(H - p.top - p.bottom) };
  return (
    <div aria-hidden style={box}>
      <div style={{ position: "absolute", inset: 0, clipPath: ARCH, background: `radial-gradient(120% 90% at 50% 35%, #fffaec, #fbeed4 60%, #f4dfb6)` }} />
      <img src={`${ART}/frame-840.webp`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}

/** Walkers of the procession: picture and width per 1 of scale. */
const WALK = { bearer: ["bearer-270", 62], shehnai: ["shehnai-360", 82], dholi: ["dholi-360", 84], ghodi: ["ghodi-780", 208] } as const;

/** One figure on the road, `x` px from the left edge. */
function Walk({ who, x, s, flip }: { who: keyof typeof WALK; x: number; s: number; flip?: boolean }) {
  const [src, w] = WALK[who];
  return <Img src={src} style={{ left: u(x), bottom: u(who === "ghodi" ? 34 : 38), width: u(w * s), transform: flip ? "scaleX(-1)" : undefined }} />;
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const cover = kind === "cover";
  return (
    <>
      <div aria-hidden style={{ position: "absolute", inset: 0, background: `url(${ART}/night.webp) 50% 0 / ${u(419)} ${u(419)} repeat, #121a44` }} />
      <Arch p={panelOf(kind)} />
      <Strip src="arch-1170" tile={`100% 100%`} style={{ left: 0, right: 0, top: 0, height: u(cover ? 126 : 92) }} />
      <Img src="lantern" style={{ top: u(cover ? 100 : 72), width: u(cover ? 54 : 42), left: u(6) }} />
      <Img src="lantern" style={{ top: u(cover ? 100 : 72), width: u(cover ? 54 : 42), right: u(6) }} />
      <Strip src="border-1170" tile={`${u(195)} ${u(50)}`} style={{ left: 0, right: 0, bottom: 0, height: u(50) }} />
      {cover && (
        <>
          <Walk who="bearer" x={4} s={1.3} />
          <Walk who="shehnai" x={66} s={1.3} />
          <Walk who="dholi" x={150} s={1.3} />
          <Walk who="ghodi" x={292} s={1.18} />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Walk who="shehnai" x={14} s={0.95} />
          <Walk who="dholi" x={96} s={0.95} />
          <Walk who="ghodi" x={330} s={0.95} />
        </>
      )}
      {kind === "events" && (
        <>
          <Walk who="bearer" x={14} s={1} />
          <Walk who="dholi" x={82 + (index % 2) * 20} s={0.95} />
          <Walk who="shehnai" x={380} s={0.95} flip />
          <Walk who="bearer" x={480} s={1} flip />
        </>
      )}
      {kind === "family" && (
        <>
          <Walk who="bearer" x={16} s={1.05} />
          <Walk who="shehnai" x={82} s={0.9} />
          <Walk who="dholi" x={392} s={0.9} flip />
          <Walk who="bearer" x={478} s={1.05} flip />
        </>
      )}
      {kind === "page" && index % 2 === 0 && (
        <>
          <Walk who="shehnai" x={40} s={1} />
          <Walk who="ghodi" x={188} s={0.88} />
          <Walk who="dholi" x={420} s={1} flip />
        </>
      )}
      {kind === "page" && index % 2 === 1 && (
        <>
          <Walk who="bearer" x={18} s={1.1} />
          <Walk who="shehnai" x={130} s={1.05} />
          <Walk who="dholi" x={340} s={1.05} flip />
          <Walk who="bearer" x={473} s={1.1} flip />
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
  const top = p.top + h * (kind === "cover" ? 0.14 : kind === "page" ? 0.165 : 0.125);
  const bottom = kind === "cover" ? 334 : kind === "invitation" ? 262 : kind === "page" ? 250 : 172;
  return { top, bottom, left: side, right: side };
}

function Ornament() {
  return <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: "13em", height: "auto", margin: "0.1em 0", flexShrink: 0 }} />;
}

const DISPLAY = 'var(--w-font-display), "Noto Serif Gujarati", "Noto Serif Devanagari", serif';

export const varghodoTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#8c1a14",
    text: "#2a1c3e",
    name: "#a3201a",
    label: "#1b2457",
    labelInk: "#f6d58a",
    rule: "#b3862f",
    fontTitle: DISPLAY,
    fontText: 'var(--w-font-body), "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif',
    fontName: locale === "en" ? "var(--w-font-script)" : DISPLAY,
  }),
  Art,
  window: windowFor,
  base: 13,
  Ornament,
};
