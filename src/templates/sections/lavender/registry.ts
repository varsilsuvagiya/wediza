import type { TemplateSections } from "../extension";
import {
  LavenderCountdownSection,
  LavenderCouple,
  LavenderFamily,
  LavenderFooter,
  LavenderGallery,
  LavenderHero,
  LavenderStory,
  LavenderTimeline,
  LavenderVenue,
} from "./sections";

/** Lavender Dreams section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const lavenderSections: TemplateSections = {
  hero: LavenderHero,
  story: LavenderStory,
  couple: LavenderCouple,
  countdown: LavenderCountdownSection,
  timeline: LavenderTimeline,
  venue: LavenderVenue,
  gallery: LavenderGallery,
  family: LavenderFamily,
  footer: LavenderFooter,
};
