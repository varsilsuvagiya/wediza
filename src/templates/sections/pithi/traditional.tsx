import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Pithi skin of the traditional kankotri: leaf green cloth hung with the marigold toran and strings, the turmeric window in
 * the marigold arch, the flower ring around the cover's names, and the brass bowl of pithi among heaped marigolds below.
 * Sizes are reference px (1/559 of the page width; A4 is 559 x 791).
 */

const ART = "/templates/pithi";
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
const panelOf = (kind: TraditionalPageKind): Panel => (kind === "cover" ? { top: 34, side: 24, bottom: 56 } : { top: 38, side: 24, bottom: 46 });

/** Inside of the design's arched frame, as shares of its box (traced along the middle of its band). */
const ARCH = "polygon(3.5% 91.5%, 3.5% 39%, 7% 29%, 13% 21%, 21% 14%, 32% 9%, 50% 5%, 68% 9%, 79% 14%, 87% 21%, 93% 29%, 96.5% 39%, 96.5% 91.5%)";

/** The cream window of the card: the design's paper cut to the arch, with its own frame around it. */
function Arch({ p }: { p: Panel }) {
  const box: CSSProperties = { position: "absolute", top: u(p.top), left: u(p.side), width: u(W - 2 * p.side), height: u(H - p.top - p.bottom) };
  return (
    <div aria-hidden style={box}>
      <div style={{ position: "absolute", inset: 0, clipPath: ARCH, background: `url(${ART}/paper.webp) 50% 0 / ${u(419)} ${u(419)} repeat, #fdf0c8` }} />
      <img src={`${ART}/frame-840.webp`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}

function Blooms({ x, bottom, size }: { x: number; bottom: number; size: number }) {
  return (
    <>
      {(["left", "right"] as const).map((side) => (
        <div key={side}>
          <Img src="leaf" style={{ width: u(size * 0.8), [side]: u(x + size * 0.7), bottom: u(bottom), transform: side === "left" ? "rotate(40deg)" : "rotate(-130deg)" }} />
          <Img src="bloom-orange" style={{ width: u(size), [side]: u(x), bottom: u(bottom + size * 0.25) }} />
          <Img src="bloom-yellow" style={{ width: u(size * 0.72), [side]: u(x + size * 0.68), bottom: u(bottom - 6) }} />
        </div>
      ))}
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const cover = kind === "cover";
  return (
    <>
      <div aria-hidden style={{ position: "absolute", inset: 0, background: `url(${ART}/cloth.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #1f4a1c` }} />
      <Arch p={panelOf(kind)} />
      {cover && <Img src="ring-1170" style={{ left: u((W - 428) / 2), top: u(96), width: u(428) }} />}
      <Strip src="string" tile={`100% ${u(228)}`} style={{ top: u(30), left: 0, width: u(38), height: u(cover ? 500 : 456) }} />
      <Strip src="string" tile={`100% ${u(228)}`} style={{ top: u(30), right: 0, width: u(38), height: u(cover ? 456 : 500) }} />
      <Strip src="toran" tile={`${u(390)} ${u(44)}`} style={{ top: 0, left: 0, right: 0, height: u(44) }} />
      <Strip src="heap-1170" tile={`${u(W * 0.7)} ${u(W * 0.7 * 0.282)}`} style={{ left: 0, right: 0, bottom: 0, height: u(cover ? 110 : 80), backgroundPosition: "50% 100%" }} />
      {cover && (
        <>
          <Stand src="bowl-960" width={350} bottom={24} />
          <Blooms x={14} bottom={70} size={68} />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Stand src="bowl-960" width={220} bottom={24} />
          <Blooms x={30} bottom={60} size={60} />
        </>
      )}
      {kind === "events" && (
        <>
          <Stand src={index % 2 ? "ev-dhol-396" : "ev-haldi-396"} width={104} bottom={36} />
          <Stand src="bowl-960" width={160} bottom={28} dx={-172} />
          <Stand src="bowl-960" width={160} bottom={28} dx={172} flip />
        </>
      )}
      {kind === "family" && (
        <>
          <Stand src="bowl-960" width={200} bottom={24} />
          <Stand src="ev-kalash-396" width={88} bottom={40} dx={-188} />
          <Stand src="ev-kalash-396" width={88} bottom={40} dx={188} />
        </>
      )}
      {kind === "page" && index % 2 === 0 && (
        <>
          <Stand src="ev-varmala-396" width={100} bottom={40} />
          <Blooms x={96} bottom={52} size={70} />
          <Stand src="ev-diya-396" width={76} bottom={36} dx={-216} />
          <Stand src="ev-diya-396" width={76} bottom={36} dx={216} />
        </>
      )}
      {kind === "page" && index % 2 === 1 && (
        <>
          <Stand src="bowl-960" width={210} bottom={24} />
          <Blooms x={40} bottom={56} size={66} />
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
  if (kind === "cover") return { top: 172, bottom: 791 - 448, left: 144, right: 144 };
  const top = p.top + h * (kind === "page" ? 0.165 : 0.125);
  const bottom = kind === "invitation" ? 190 : kind === "family" ? 174 : 158;
  return { top, bottom, left: side, right: side };
}

function Ornament() {
  return <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: "13em", height: "auto", margin: "0.1em 0", flexShrink: 0 }} />;
}

const DISPLAY = 'var(--w-font-display), "Noto Serif Gujarati", "Noto Serif Devanagari", serif';

export const pithiTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#9c3d06",
    text: "#3a2408",
    name: "#9c3d06",
    label: "#2f5d1e",
    labelInk: "#fff3c8",
    rule: "#b8862b",
    fontTitle: DISPLAY,
    fontText: 'var(--w-font-body), "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif',
    fontName: locale === "en" ? "var(--w-font-script)" : DISPLAY,
  }),
  Art,
  window: windowFor,
  base: 13,
  Ornament,
};
