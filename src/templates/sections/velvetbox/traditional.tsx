import type { CSSProperties } from "react";
import type { Box, TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";
import { Pic } from "../../kankotri/traditional/scene";
import { VELVET_ART as A } from "./art";

/**
 * The Velvet Box skin of the traditional kankotri: every page is the walnut table with emerald silk, the text on the torn
 * gold-framed card, dressed with the website's own white roses, satin bow, pearls, ring box, gold seal, letters, pen and
 * pocket watch. Sizes are reference px (1/559 of the page width).
 */

const u = (n: number) => `calc(${n} * var(--k-u))`;
const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_D = `"PL Playfair Display", ${TAIL}`;
const F_B = `"PL Cormorant Garamond", ${TAIL}`;
const F_S = `"PL Pinyon Script", ${TAIL}`;

const shade = `drop-shadow(0 ${u(7)} ${u(8)} rgba(0,0,0,.55))`;
const art = (name: string, style: CSSProperties) => <Pic src={`${A}/${name}.webp`} style={{ filter: shade, ...style }} />;

/** The card: torn paper with its gold keylines, nine-sliced from the website's reply card. */
function panel(kind: TraditionalPageKind): Box {
  if (kind === "cover") return { top: 70, left: 30, right: 30, bottom: 130 };
  if (kind === "invitation") return { top: 68, left: 22, right: 22, bottom: 60 };
  return { top: 60, left: 20, right: 20, bottom: 50 };
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const b = panel(kind);
  return (
    <>
      <Pic src={`${A}/table.webp`} style={{ top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(150), background: `url(${A}/velvet.webp) 0 0 / ${u(300)} auto repeat`, WebkitMaskImage: "linear-gradient(#000 45%, transparent)", maskImage: "linear-gradient(#000 45%, transparent)" }} />
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: u(b.top),
          left: u(b.left),
          right: u(b.right),
          bottom: u(b.bottom),
          boxSizing: "border-box",
          borderStyle: "solid",
          borderColor: "transparent",
          borderWidth: u(46),
          borderImage: `url(${A}/reply-card.webp) 92 fill / ${u(46)} stretch`,
          filter: `drop-shadow(0 ${u(10)} ${u(14)} rgba(0,0,0,.6))`,
        }}
      />
      {kind === "cover" && (
        <>
          {art("roses", { left: "50%", marginLeft: u(-200), top: u(14), width: u(400) })}
          {art("tassel", { left: u(8), top: u(-30), width: u(44) })}
          {art("tassel", { right: u(8), top: u(-30), width: u(44) })}
          {art("letters", { left: u(2), bottom: u(2), width: u(150), transform: "rotate(-9deg)" })}
          {art("watch", { right: u(2), bottom: u(4), width: u(150) })}
          {art("pearls", { left: u(90), bottom: u(2), width: u(380) })}
          {art("rings", { left: "50%", marginLeft: u(-68), bottom: u(8), width: u(136) })}
        </>
      )}
      {kind === "invitation" && (
        <>
          {art("bow", { left: "50%", marginLeft: u(-62), top: u(14), width: u(124) })}
          {art("orchid", { left: u(-14), top: u(-6), width: u(62) })}
          {art("orchid", { right: u(-14), top: u(-6), width: u(62), transform: "scaleX(-1)" })}
          {art("seal", { left: "50%", marginLeft: u(-36), bottom: u(24), width: u(72) })}
          {art("roses", { left: u(-70), bottom: u(8), width: u(250), transform: "rotate(8deg)" })}
          {art("roses", { right: u(-70), bottom: u(8), width: u(250), transform: "scaleX(-1) rotate(8deg)" })}
        </>
      )}
      {kind === "events" && (
        <>
          {art("roses", { left: "50%", marginLeft: u(-150), top: u(10), width: u(300) })}
          {art(index % 2 ? "pen" : "pearls", { left: u(120), bottom: u(12), width: u(320) })}
          {art(index % 2 ? "watch" : "rings", { left: u(8), bottom: u(6), width: u(index % 2 ? 96 : 80) })}
          {art("seal", { right: u(12), bottom: u(10), width: u(70) })}
        </>
      )}
      {kind === "family" && (
        <>
          {art("bow", { left: "50%", marginLeft: u(-50), top: u(10), width: u(100) })}
          {art("orchid", { left: u(-12), bottom: u(-10), width: u(56), transform: "rotate(12deg)" })}
          {art("orchid", { right: u(-12), bottom: u(-10), width: u(56), transform: "scaleX(-1) rotate(12deg)" })}
          {art("roses", { left: "50%", marginLeft: u(-160), bottom: u(8), width: u(320) })}
        </>
      )}
      {kind === "page" && (
        <>
          {art("roses", { left: "50%", marginLeft: u(-160), top: u(10), width: u(320) })}
          {art("letters", { left: u(8), bottom: u(4), width: u(96), transform: "rotate(-8deg)" })}
          {art("watch", { right: u(8), bottom: u(4), width: u(100) })}
          {art("seal", { left: "50%", marginLeft: u(-36), bottom: u(14), width: u(72) })}
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind): Box {
  const p = panel(kind);
  const side = p.left + 54;
  const bottom = { cover: 204, invitation: 118, events: 110, family: 112, page: 128 }[kind];
  return { top: p.top + (kind === "cover" ? 46 : kind === "invitation" ? 54 : 42), left: side, right: side, bottom };
}

export const velvetboxTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#0E3B2C",
    text: "#2b2a26",
    name: "#8a6418",
    label: "#0E3B2C",
    labelInk: "#F1DCA4",
    rule: "#B89048",
    fontTitle: F_D,
    fontText: F_B,
    fontName: locale === "en" ? F_S : F_D,
  }),
  Art,
  window: windowFor,
  base: 13.5,
};
