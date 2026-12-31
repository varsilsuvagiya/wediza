import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Royal Palace skin of the traditional kankotri: the flowering arches, palace gardens, fountains, peacocks and lake domes of the
 * website's own plates frame a calm ivory window, a different scene for each kind of page.
 * The page images are composed once from the template's own art into public/kankotri/print/palace/ (cover, invite, events,
 * family, page), so the PDF shares a few rasters instead of carrying heavy vector art. Windows are reference px (559 × 791).
 */
const FILE: Record<TraditionalPageKind, string> = { cover: "cover", invitation: "invite", events: "events", family: "family", page: "page" };

function Art({ kind }: { kind: TraditionalPageKind; index: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`/kankotri/print/palace/${FILE[kind]}.webp`} alt="" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

const WINDOWS: Record<TraditionalPageKind, { top: number; side: number; bottom: number }> = {
  cover: { top: 62, side: 52, bottom: 284 },
  invitation: { top: 92, side: 66, bottom: 238 },
  events: { top: 70, side: 50, bottom: 238 },
  family: { top: 62, side: 46, bottom: 238 },
  page: { top: 82, side: 62, bottom: 238 },
};

const INDIC = "var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)";

export const palaceTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#6e151c",
    text: "#2a1616",
    name: "#8c1d28",
    label: "#6e151c",
    labelInk: "#fbf5ea",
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
