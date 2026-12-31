import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Kankavati skin of the traditional kankotri: the red wedding cloth with the tied thread and marigold corners at the head,
 * the cream letter inside the brass and kumkum arch, and the puja things (thali, kankavati pots, border) along the foot.
 * Sizes are reference px (1/559 of the page width; A4 is 559 x 791).
 */

const ART = "/templates/kankavati";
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
const panelOf = (kind: TraditionalPageKind): Panel => (kind === "cover" ? { top: 34, side: 22, bottom: 62 } : { top: 34, side: 22, bottom: 44 });

/** Inside of the design's arched frame, as shares of its box (traced along the middle of its band). */
const ARCH = "polygon(3.5% 91.5%, 3.5% 39%, 7% 29%, 13% 21%, 21% 14%, 32% 9%, 50% 5%, 68% 9%, 79% 14%, 87% 21%, 93% 29%, 96.5% 39%, 96.5% 91.5%)";

/** The cream window of the card: the design's paper cut to the arch, with its own frame around it. */
function Arch({ p }: { p: Panel }) {
  const box: CSSProperties = { position: "absolute", top: u(p.top), left: u(p.side), width: u(W - 2 * p.side), height: u(H - p.top - p.bottom) };
  return (
    <div aria-hidden style={box}>
      <div style={{ position: "absolute", inset: 0, clipPath: ARCH, background: `url(${ART}/paper.webp) 50% 0 / ${u(419)} ${u(419)} repeat, #f8efd9` }} />
      <img src={`${ART}/frame-840.webp`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}

/** The head of every page: the tied thread across it and a marigold spray in each corner. */
function Head() {
  return (
    <>
      <Strip src="thread" tile={`${u(351)} ${u(36)}`} style={{ top: u(4), left: 0, right: 0, height: u(36) }} />
      <Img src="corner" style={{ width: u(104), left: u(0), top: u(0) }} />
      <Img src="corner" style={{ width: u(104), right: u(0), top: u(0), transform: "scaleX(-1)" }} />
    </>
  );
}

const Foot = () => <Strip src="border-1170" tile={`${u(234)} ${u(60)}`} style={{ left: 0, right: 0, bottom: 0, height: u(60) }} />;

function Pots({ width, bottom, x }: { width: number; bottom: number; x: number }) {
  return (
    <>
      <Img src="pot-300" style={{ width: u(width), left: u(x), bottom: u(bottom) }} />
      <Img src="pot-300" style={{ width: u(width), right: u(x), bottom: u(bottom) }} />
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const v = kind === "events" ? index % 2 : 0;
  return (
    <>
      <div aria-hidden style={{ position: "absolute", inset: 0, background: `url(${ART}/cloth.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #7d1a14` }} />
      <Arch p={panelOf(kind)} />
      <Head />
      <Foot />
      {kind === "cover" && (
        <>
          <Img src="chandlo" style={{ width: u(76), left: u((W - 76) / 2), top: u(82) }} />
          <Stand src="thali-960" width={370} bottom={18} />
          <Pots width={112} bottom={50} x={6} />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Img src="chandlo" style={{ width: u(48), left: u((W - 48) / 2), top: u(62) }} />
          <Stand src="thali-960" width={230} bottom={22} />
          <Pots width={100} bottom={44} x={16} />
        </>
      )}
      {kind === "events" && (
        <>
          <Pots width={104} bottom={40} x={8} />
          <Stand src={v ? "ev-diya-396" : "ev-kalash-396"} width={78} bottom={32} />
          <Stand src="ev-dhol-396" width={66} bottom={32} dx={-104} />
          <Stand src="ev-mandap-396" width={66} bottom={32} dx={104} />
        </>
      )}
      {kind === "family" && (
        <>
          <Img src="knot" style={{ width: u(84), left: u((W - 84) / 2), top: u(48) }} />
          <Stand src="thali-960" width={220} bottom={22} />
          <Stand src="ev-diya-396" width={74} bottom={30} dx={-186} />
          <Stand src="ev-diya-396" width={74} bottom={30} dx={186} />
        </>
      )}
      {kind === "page" && index % 2 === 0 && (
        <>
          <Img src="chandlo" style={{ width: u(48), left: u((W - 48) / 2), top: u(62) }} />
          <Stand src="ev-varmala-396" width={96} bottom={34} />
          <Stand src="pot-300" width={92} bottom={42} dx={-150} />
          <Stand src="pot-300" width={92} bottom={42} dx={150} />
        </>
      )}
      {kind === "page" && index % 2 === 1 && (
        <>
          <Img src="knot" style={{ width: u(78), left: u((W - 78) / 2), top: u(48) }} />
          <Pots width={104} bottom={40} x={14} />
          <Stand src="thali-960" width={240} bottom={22} />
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
  const top = p.top + h * (kind === "cover" ? 0.19 : kind === "page" ? 0.17 : 0.14);
  const bottom = kind === "cover" ? 245 : kind === "invitation" ? 175 : kind === "family" ? 162 : 148;
  return { top, bottom, left: side, right: side };
}

function Ornament() {
  return <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: "13em", height: "auto", margin: "0.1em 0", flexShrink: 0 }} />;
}

const DISPLAY = 'var(--w-font-display), "Noto Serif Gujarati", "Noto Serif Devanagari", serif';

export const kankavatiTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#8c1a12",
    text: "#3a140f",
    name: "#a02018",
    label: "#a02018",
    labelInk: "#fdf0d2",
    rule: "#b0852f",
    fontTitle: DISPLAY,
    fontText: 'var(--w-font-body), "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif',
    fontName: locale === "en" ? "var(--w-font-script)" : DISPLAY,
  }),
  Art,
  window: windowFor,
  base: 13,
  Ornament,
};
