import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Toran skin of the traditional kankotri: a mango-leaf and marigold toran over every page, marigold strings down the sides,
 * and at the foot banana plants, kalash, rangoli, diyas and peacocks around a cream window.
 * The page images are composed once from the template's own art into public/kankotri/print/toran/ (cover, invite, events,
 * family, page), so the PDF shares a few rasters instead of carrying heavy vector art. Windows are reference px (559 × 791).
 */
const FILE: Record<TraditionalPageKind, string> = { cover: "cover", invitation: "invite", events: "events", family: "family", page: "page" };

function Art({ kind }: { kind: TraditionalPageKind; index: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`/kankotri/print/toran/${FILE[kind]}.webp`} alt="" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

const WINDOWS: Record<TraditionalPageKind, { top: number; side: number; bottom: number }> = {
  cover: { top: 104, side: 84, bottom: 228 },
  invitation: { top: 112, side: 70, bottom: 182 },
  events: { top: 108, side: 70, bottom: 182 },
  family: { top: 108, side: 70, bottom: 182 },
  page: { top: 108, side: 70, bottom: 182 },
};

const INDIC = "var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)";

export const toranTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#8e1b24",
    text: "#2c4420",
    name: "#b4232c",
    label: "#1f5a3a",
    labelInk: "#fff4d6",
    rule: "#a67c24",
    fontTitle: locale === "hi" ? `var(--wf-yatra), var(--w-font-display), ${INDIC}` : `var(--w-font-display), ${INDIC}`,
    fontText: `var(--w-font-body), ${INDIC}`,
    fontName: locale === "en" ? "var(--w-font-script)" : `var(--w-font-display), ${INDIC}`,
  }),
  Art,
  window: (kind) => {
    const w = WINDOWS[kind];
    return { top: w.top, bottom: w.bottom, left: w.side, right: w.side };
  },
  base: 13,
};
