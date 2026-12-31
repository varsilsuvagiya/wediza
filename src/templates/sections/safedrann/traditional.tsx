import type { CSSProperties } from "react";
import type { Box, TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";
import { Pic } from "../../kankotri/traditional/scene";
import { SAFED_ART as A } from "./art";

/**
 * Safed Rann skin of the traditional kankotri: every page is the White Desert of Kutch (sunset, full-moon night or lantern
 * night) under the Kutchi toran, the text on the website's mirror-work card, with the decorated camels, painted pots, potli,
 * jewellery and flamingos standing on the salt at the foot. Sizes are reference px (1/559 of the page width).
 */

const u = (n: number) => `calc(${n} * var(--k-u))`;
const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_D = `"PL SR Marcellus", ${TAIL}`;
const F_B = `"PL SR Rasa", ${TAIL}`;
const F_S = `"PL SR Alex Brush", ${TAIL}`;

const shade = `drop-shadow(0 ${u(7)} ${u(7)} rgba(20,8,20,.45))`;
const art = (name: string, style: CSSProperties) => <Pic src={`${A}/${name}.webp`} style={{ filter: shade, ...style }} />;

function sceneFor(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") return "rann-moon";
  if (kind === "invitation") return "rann-sunset";
  if (kind === "events") return index % 2 ? "night-lit" : "rann-sunset";
  if (kind === "family") return index % 2 ? "rann-sunset" : "night-lit";
  return index % 2 ? "rann-moon" : "rann-sunset";
}

/** The panel (the website's mirror-work card, nine-sliced so the border keeps its shape at any size). */
function panel(kind: TraditionalPageKind): Box {
  if (kind === "cover") return { top: 80, left: 24, right: 24, bottom: 108 };
  if (kind === "invitation") return { top: 72, left: 14, right: 14, bottom: 66 };
  return { top: 68, left: 12, right: 12, bottom: 48 };
}

function Card({ b }: { b: Box }) {
  return (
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
        borderWidth: `${u(48)} ${u(50)} ${u(62)}`,
        borderImage: `url(${A}/invite-card.webp) 205 212 268 212 fill / ${u(48)} ${u(50)} ${u(62)} stretch`,
        filter: `drop-shadow(0 ${u(8)} ${u(12)} rgba(10,6,30,.5))`,
      }}
    />
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const b = panel(kind);
  return (
    <>
      <Pic src={`${A}/${sceneFor(kind, index)}.webp`} style={{ top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <Card b={b} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: u(-4), height: u(84), background: `url(${A}/toran.webp) 50% 0 / auto 100% repeat-x`, filter: shade }} />
      {kind === "cover" && (
        <>
          {art("lantern", { left: u(8), top: u(56), width: u(50) })}
          {art("lantern", { right: u(8), top: u(56), width: u(50) })}
          {art("camel-kneel", { left: u(2), bottom: u(4), width: u(292) })}
          {art("pottery", { right: u(92), bottom: u(8), width: u(150) })}
          {art("potli", { right: u(6), bottom: u(8), width: u(108) })}
        </>
      )}
      {kind === "invitation" && (
        <>
          {art("bell", { left: u(10), top: u(52), width: u(34) })}
          {art("bell", { right: u(10), top: u(52), width: u(34) })}
          {art("camel-cart", { left: "50%", marginLeft: u(-100), bottom: u(4), width: u(200) })}
          {art("pottery", { left: u(4), bottom: u(6), width: u(110) })}
          {art("potli", { right: u(10), bottom: u(6), width: u(80) })}
        </>
      )}
      {kind === "events" && (
        <>
          {art(index % 2 ? "camel" : "camel-kneel", { left: u(2), bottom: u(2), width: u(index % 2 ? 108 : 148) })}
          {art("flamingo-1", { right: u(6), top: u(56), width: u(88) })}
          {art("pottery", { right: u(6), bottom: u(4), width: u(118) })}
        </>
      )}
      {kind === "family" && (
        <>
          {art("lantern", { left: u(6), top: u(56), width: u(34) })}
          {art("lantern", { right: u(6), top: u(56), width: u(34) })}
          {art("potli", { left: u(8), bottom: u(4), width: u(86) })}
          {art("jewellery", { right: u(8), bottom: u(4), width: u(98) })}
        </>
      )}
      {kind === "page" && (
        <>
          {art("flamingo-2", { left: u(8), top: u(62), width: u(92) })}
          {art("flamingo-3", { right: u(8), top: u(56), width: u(80) })}
          {art("camel-cart", { left: "50%", marginLeft: u(-90), bottom: u(2), width: u(180) })}
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind): Box {
  const p = panel(kind);
  const side = p.left + 60;
  const bottom = { cover: 188, invitation: 140, events: 124, family: 118, page: 122 }[kind];
  return { top: p.top + 52, left: side, right: side, bottom };
}

export const safedrannTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#9c1c16",
    text: "#1d2433",
    name: "#b3261e",
    label: "#121B3A",
    labelInk: "#F7E2AC",
    rule: "#c98a2b",
    fontTitle: F_D,
    fontText: F_B,
    fontName: locale === "en" ? F_S : F_D,
  }),
  Art,
  window: windowFor,
  base: 13,
};
