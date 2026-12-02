import type { TemplateSections } from "../extension";
import {
  SageCountdownSection,
  SageCouple,
  SageFamily,
  SageFooter,
  SageGallery,
  SageHero,
  SageStory,
  SageTimeline,
  SageVenue,
} from "./sections";

/** Sage & Silk section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const sageSections: TemplateSections = {
  hero: SageHero,
  couple: SageCouple,
  story: SageStory,
  countdown: SageCountdownSection,
  timeline: SageTimeline,
  venue: SageVenue,
  gallery: SageGallery,
  family: SageFamily,
  footer: SageFooter,
};
