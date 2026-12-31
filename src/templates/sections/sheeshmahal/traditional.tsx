import type { CSSProperties } from "react";
import type { Box, TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";
import { Pic } from "../../kankotri/traditional/scene";
import { SHEESH_ART as A } from "./art";

/**
 * Sheesh Mahal skin of the traditional kankotri: every page is the lit hall of mirrors with the website's jewelled ivory arch
 * card standing in it, hanging lanterns in the corners above and the mirror-work peacocks and diyas at the foot.
 * Sizes are reference px (1/559 of the page width).
 */

const u = (n: number) => `calc(${n} * var(--k-u))`;
const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_B = `"PL SM Cormorant Garamond", ${TAIL}`;
const F_S = `"PL SM Great Vibes", ${TAIL}`;
const F_K = `"PL SM Cinzel", ${TAIL}`;

const shade = `drop-shadow(0 ${u(6)} ${u(8)} rgba(0,0,0,.6))`;
const art = (name: string, style: CSSProperties) => <Pic src={`${A}/${name}.webp`} style={{ filter: shade, ...style }} />;
const lanterns = (w: number, top: number) => (
  <>
    {art("lantern", { left: u(12), top: u(top), width: u(w) })}
    {art("lantern", { right: u(12), top: u(top), width: u(w) })}
  </>
);
/** The peacocks face each other: the drawing faces left, so the left one is mirrored. */
const peacocks = (w: number, bottom: number) => (
  <>
    {art("peacock", { left: u(-6), bottom: u(bottom), width: u(w), transform: "scaleX(-1)" })}
    {art("peacock", { right: u(-6), bottom: u(bottom), width: u(w) })}
  </>
);

/** The arch card: its top edge, width inset and foot. */
function panel(kind: TraditionalPageKind): Box {
  if (kind === "cover") return { top: 30, left: 24, right: 24, bottom: 76 };
  return { top: 16, left: 6, right: 6, bottom: 22 };
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const b = panel(kind);
  return (
    <>
      <Pic src={`${A}/hall-lit.webp`} style={{ top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <Pic
        src={`${A}/invite-card.webp`}
        style={{ top: u(b.top), left: u(b.left), width: u(559 - b.left - b.right), height: u(791 - b.top - b.bottom), filter: `drop-shadow(0 ${u(10)} ${u(16)} rgba(0,0,0,.65))` }}
      />
      {kind === "cover" && (
        <>
          {lanterns(54, -40)}
          {peacocks(178, 2)}
          {art("diya", { left: "50%", marginLeft: u(-44), bottom: u(8), width: u(88) })}
          {art("diya", { left: u(156), bottom: u(6), width: u(50) })}
          {art("diya", { right: u(156), bottom: u(6), width: u(50) })}
        </>
      )}
      {kind === "invitation" && (
        <>
          {lanterns(42, -26)}
          {peacocks(104, 2)}
          {art("diya", { left: "50%", marginLeft: u(-28), bottom: u(8), width: u(56) })}
        </>
      )}
      {kind === "events" && (
        <>
          {lanterns(index % 2 ? 36 : 44, -30)}
          {art("diya", { left: u(6), bottom: u(6), width: u(index % 2 ? 62 : 70) })}
          {art("diya", { right: u(6), bottom: u(6), width: u(index % 2 ? 62 : 70) })}
        </>
      )}
      {kind === "family" && (
        <>
          {lanterns(34, -20)}
          {peacocks(94, 0)}
        </>
      )}
      {kind === "page" && (
        <>
          {lanterns(44, -24)}
          {peacocks(100, 0)}
          {art("diya", { left: "50%", marginLeft: u(-30), bottom: u(10), width: u(60) })}
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind): Box {
  if (kind === "cover") return { top: 178, left: 106, right: 106, bottom: 186 };
  const bottom = kind === "invitation" ? 130 : kind === "events" ? 112 : kind === "family" ? 122 : 132;
  return { top: 150, left: 86, right: 86, bottom };
}

export const sheeshmahalTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#6E1325",
    text: "#2B1B12",
    name: "#9e1b32",
    label: "#0B1026",
    labelInk: "#F4DFA6",
    rule: "#B8892F",
    fontTitle: locale === "en" ? F_K : F_B,
    fontText: F_B,
    fontName: locale === "en" ? F_S : F_B,
  }),
  Art,
  window: windowFor,
  base: 13.5,
};
