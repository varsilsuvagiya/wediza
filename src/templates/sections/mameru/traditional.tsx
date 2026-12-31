import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Mameru skin of the traditional kankotri: emerald silk hung with the rani valance and bangle strings, the ivory window in
 * the gold and rani arch, and the maternal uncle's gift trunk, its goods and bangles on the floor runner below.
 * Sizes are reference px (1/559 of the page width; A4 is 559 x 791).
 */

const ART = "/templates/mameru";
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
const panelOf = (kind: TraditionalPageKind): Panel => (kind === "cover" ? { top: 62, side: 30, bottom: 58 } : { top: 52, side: 24, bottom: 44 });

/** Inside of the design's arched frame, as shares of its box (traced along the middle of its band). */
const ARCH = "polygon(3.5% 91.5%, 3.5% 39%, 7% 29%, 13% 21%, 21% 14%, 32% 9%, 50% 5%, 68% 9%, 79% 14%, 87% 21%, 93% 29%, 96.5% 39%, 96.5% 91.5%)";

/** The cream window of the card: the design's paper cut to the arch, with its own frame around it. */
function Arch({ p }: { p: Panel }) {
  const box: CSSProperties = { position: "absolute", top: u(p.top), left: u(p.side), width: u(W - 2 * p.side), height: u(H - p.top - p.bottom) };
  return (
    <div aria-hidden style={box}>
      <div style={{ position: "absolute", inset: 0, clipPath: ARCH, background: `url(${ART}/ivory.webp) 50% 0 / ${u(419)} ${u(419)} repeat, #fbf1dc` }} />
      <img src={`${ART}/frame-840.webp`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}

/** The open gift trunk (raised lid, goods, box), `width` wide and standing `bottom` above the foot. */
function Trunk({ width, bottom }: { width: number; bottom: number }) {
  const k = width / 360;
  return (
    <>
      <Stand src="lidup-1080" width={width} bottom={bottom + 138 * k} />
      <Stand src="goods-990" width={330 * k} bottom={bottom + 113 * k} />
      <Stand src="trunk-1080" width={width} bottom={bottom} />
    </>
  );
}

function Kadas({ width, bottom, x }: { width: number; bottom: number; x: number }) {
  return (
    <>
      <Img src="kada" style={{ width: u(width), left: u(x), bottom: u(bottom) }} />
      <Img src="kada" style={{ width: u(width), right: u(x), bottom: u(bottom), transform: "scaleX(-1)" }} />
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const cover = kind === "cover";
  return (
    <>
      <div aria-hidden style={{ position: "absolute", inset: 0, background: `url(${ART}/cloth.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #0c4a33` }} />
      <Arch p={panelOf(kind)} />
      <Strip src="swag-1170" tile={`100% 100%`} style={{ left: 0, right: 0, top: 0, height: u(cover ? 122 : 92) }} />
      <Img src="hang" style={{ top: u(cover ? 70 : 56), width: u(cover ? 62 : 48), left: u(0) }} />
      <Img src="hang" style={{ top: u(cover ? 70 : 56), width: u(cover ? 62 : 48), right: u(0) }} />
      <Strip src="border-1170" tile={`${u(218)} ${u(56)}`} style={{ left: 0, right: 0, bottom: 0, height: u(56) }} />
      {cover && (
        <>
          <Trunk width={420} bottom={22} />
          <Kadas width={92} bottom={18} x={4} />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Trunk width={250} bottom={24} />
          <Kadas width={94} bottom={38} x={24} />
        </>
      )}
      {kind === "events" && (
        <>
          <Stand src={index % 2 ? "ev-mandap-396" : "ev-dhol-396"} width={76} bottom={30} dx={-200} />
          <Stand src={index % 2 ? "ev-varmala-396" : "ev-mehndi-396"} width={76} bottom={30} dx={200} />
          <Stand src="goods-990" width={250} bottom={28} />
        </>
      )}
      {kind === "family" && (
        <>
          <Stand src="trunk-1080" width={270} bottom={26} />
          <Stand src="lid-1110" width={274} bottom={119} />
          <Stand src="ev-kalash-396" width={80} bottom={30} dx={-196} />
          <Stand src="ev-kalash-396" width={80} bottom={30} dx={196} />
        </>
      )}
      {kind === "page" && index % 2 === 0 && (
        <>
          <Trunk width={230} bottom={24} />
          <Stand src="ev-diya-396" width={80} bottom={32} dx={-176} />
          <Stand src="ev-diya-396" width={80} bottom={32} dx={176} />
        </>
      )}
      {kind === "page" && index % 2 === 1 && (
        <>
          <Stand src="goods-990" width={270} bottom={30} />
          <Kadas width={100} bottom={36} x={20} />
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
  const top = p.top + h * (kind === "cover" ? 0.145 : kind === "page" ? 0.165 : 0.125);
  const bottom = kind === "cover" ? 328 : kind === "invitation" ? 205 : kind === "events" ? 160 : kind === "family" ? 164 : 190;
  return { top, bottom, left: side, right: side };
}

function Ornament() {
  return <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: "13em", height: "auto", margin: "0.1em 0", flexShrink: 0 }} />;
}

const DISPLAY = 'var(--w-font-display), "Noto Serif Gujarati", "Noto Serif Devanagari", serif';

export const mameruTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#0f6b47",
    text: "#2f1a20",
    name: "#a81a5b",
    label: "#a81a5b",
    labelInk: "#fff3dc",
    rule: "#b28a35",
    fontTitle: DISPLAY,
    fontText: 'var(--w-font-body), "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif',
    fontName: locale === "en" ? "var(--w-font-script)" : DISPLAY,
  }),
  Art,
  window: windowFor,
  base: 13,
  Ornament,
};
