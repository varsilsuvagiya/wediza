import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Rajwada skin of the traditional kankotri: a gold multifoil arch on the maroon lattice, marigold strings, and at the foot the
 * golden palace with its domes over a lotus pond with peacocks.
 * The page images are composed once from the template's own art into public/kankotri/print/rajwada/ (cover, invite, events,
 * family, page), so the PDF shares a few rasters instead of carrying heavy vector art. Windows are reference px (559 × 791).
 */
const FILE: Record<TraditionalPageKind, string> = { cover: "cover", invitation: "invite", events: "events", family: "family", page: "page" };

function Art({ kind }: { kind: TraditionalPageKind; index: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`/kankotri/print/rajwada/${FILE[kind]}.webp`} alt="" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

const WINDOWS: Record<TraditionalPageKind, { top: number; side: number; bottom: number }> = {
  cover: { top: 94, side: 66, bottom: 298 },
  invitation: { top: 98, side: 64, bottom: 214 },
  events: { top: 96, side: 62, bottom: 232 },
  family: { top: 94, side: 62, bottom: 214 },
  page: { top: 98, side: 62, bottom: 218 },
};

const INDIC = "var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)";

export const rajwadaTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#7a1520",
    text: "#3a1a14",
    name: "#9c1c2c",
    label: "#7a1520",
    labelInk: "#ffe9b8",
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
