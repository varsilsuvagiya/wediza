import type { TemplateSections } from "../extension";
import {
  MinimalCountdownSection,
  MinimalCouple,
  MinimalFamily,
  MinimalFooter,
  MinimalGallery,
  MinimalHero,
  MinimalStory,
  MinimalTimeline,
  MinimalVenue,
} from "./sections";

/** The Minimal Edit section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const minimalSections: TemplateSections = {
  hero: MinimalHero,
  couple: MinimalCouple,
  story: MinimalStory,
  countdown: MinimalCountdownSection,
  timeline: MinimalTimeline,
  venue: MinimalVenue,
  gallery: MinimalGallery,
  family: MinimalFamily,
  footer: MinimalFooter,
};
