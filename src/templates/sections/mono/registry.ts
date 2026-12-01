import type { TemplateSections } from "../extension";
import {
  MonoCountdownSection,
  MonoCouple,
  MonoFamily,
  MonoFooter,
  MonoGallery,
  MonoHero,
  MonoStory,
  MonoTimeline,
  MonoVenue,
} from "./sections";

/** Mono Modern section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const monoSections: TemplateSections = {
  hero: MonoHero,
  couple: MonoCouple,
  story: MonoStory,
  countdown: MonoCountdownSection,
  timeline: MonoTimeline,
  venue: MonoVenue,
  gallery: MonoGallery,
  family: MonoFamily,
  footer: MonoFooter,
};
