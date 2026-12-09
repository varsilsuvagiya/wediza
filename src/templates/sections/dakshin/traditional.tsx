import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Dakshin skin of the traditional kankotri: the website's own painted invitation card (gilded arch, hanging temple bells,
 * watercolour roses and foliage on cream paper), cut to the card and laid on every page; the text sits in its open arch.
 * Maroon ink, Cinzel titles, rose red names. Sizes are reference px (1/559 of the page width).
 */

const ART = "/templates/dakshin";
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The card inside welcome-bg.webp (1024 × 1024), cut inside its deckled edge. */
const CUT = { x: 196, y: 44, w: 632, h: 906 };
const sx = 559 / CUT.w;
const sy = 791 / CUT.h;

function Art() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#fbf6ec",
        backgroundImage: `url(${ART}/welcome-bg.webp)`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${u(1024 * sx)} ${u(1024 * sy)}`,
        backgroundPosition: `${u(-CUT.x * sx)} ${u(-CUT.y * sy)}`,
      }}
    />
  );
}

function windowFor(kind: TraditionalPageKind) {
  return { top: kind === "cover" ? 292 : 296, bottom: 104, left: 146, right: 146 };
}

export const dakshinTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#7a1526",
    text: "#3d0f17",
    name: "#b6203a",
    label: "#e9cf8f",
    labelInk: "#7a1526",
    rule: "#b08a3e",
    fontTitle: locale === "en" ? "var(--w-font-display)" : "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? "var(--w-font-script)" : "var(--w-font-display)",
  }),
  Art,
  window: windowFor,
  base: 12,
};
