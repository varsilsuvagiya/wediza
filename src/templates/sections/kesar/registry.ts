import type { TemplateSections } from "../extension";
import { KesarCountdown, KesarFamily, KesarFooter, KesarHero, KesarTimeline, KesarVenue, KesarWelcome } from "./sections";

/** Kesar section designs. The rest (RSVP, gallery, story…) fall back to the shared "gulbahar" design. */
export const kesarSections: TemplateSections = {
  hero: KesarHero,
  countdown: KesarCountdown,
  timeline: KesarTimeline,
  welcome: KesarWelcome,
  family: KesarFamily,
  venue: KesarVenue,
  footer: KesarFooter,
};
