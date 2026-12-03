import type { Look } from "../../engine/types";

/** Where the template's artwork lives (public/templates/palace). */
export const PALACE_ART = "/templates/palace";

/** Hero, story and finale photo for each of the four looks (the original template's own plates). */
export const plates: Record<Look, [string, string, string]> = {
  royal: ["palace-night", "palace-garden", "arch-lights"],
  minimal: ["fountain-court", "blush-arch", "palace-garden"],
  romantic: ["blush-arch", "peacock-arch", "fountain-court"],
  destination: ["lake-domes", "peacock-arch", "palace-night"],
};

export const plateUrl = (look: Look, slot: 0 | 1 | 2) => `${PALACE_ART}/${plates[look][slot]}.webp`;

/** Names shown on the style bar of the public demo. */
export const lookNames: Record<Look, string> = { royal: "Royal", minimal: "Minimal", romantic: "Romantic", destination: "Destination" };
