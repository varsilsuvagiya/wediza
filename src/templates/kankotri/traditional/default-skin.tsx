import type { TraditionalSkin } from "./skin";

/**
 * Skin for templates that have no traditional skin of their own yet: the template's palette and fonts, a double border and
 * a cream arched window (the shape of the jharokha that frames the text on printed Gujarati kankotris).
 */

const ARCH = "M46 762V236C46 156 132 124 196 100C236 85 262 72 279.5 46C297 72 323 85 363 100C427 124 513 156 513 236V762Z";

function Art() {
  return (
    <svg viewBox="0 0 559 791" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
      <rect width="559" height="791" fill="var(--w-surface)" />
      <rect x="12" y="12" width="535" height="767" fill="none" stroke="var(--w-accent2)" strokeWidth="2" />
      <rect x="18" y="18" width="523" height="755" fill="none" stroke="var(--w-accent)" strokeWidth="0.8" />
      <path d={ARCH} fill="color-mix(in oklab, var(--w-bg) 55%, #fff)" stroke="var(--w-accent2)" strokeWidth="2" />
      <path d={ARCH} transform="translate(279.5 404) scale(0.975) translate(-279.5 -404)" fill="none" stroke="var(--w-accent)" strokeWidth="0.7" />
    </svg>
  );
}

export const defaultTraditionalSkin: TraditionalSkin = {
  tokens: {
    title: "var(--w-accent)",
    text: "var(--w-text)",
    name: "var(--w-accent)",
    label: "color-mix(in oklab, var(--w-accent2) 28%, var(--w-surface))",
    labelInk: "var(--w-accent)",
    rule: "var(--w-accent2)",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: "var(--w-font-script)",
  },
  Art,
  window: (kind) => (kind === "cover" ? { top: 150, left: 78, right: 78, bottom: 70 } : { top: 92, left: 66, right: 66, bottom: 44 }),
};
