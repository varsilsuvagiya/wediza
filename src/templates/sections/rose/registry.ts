import type { TemplateSections } from "../extension";
import {
  RoseCountdownSection,
  RoseCouple,
  RoseFamily,
  RoseFooter,
  RoseGallery,
  RoseHero,
  RoseStory,
  RoseTimeline,
  RoseVenue,
} from "./sections";

/** Rose Garden section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const roseSections: TemplateSections = {
  hero: RoseHero,
  couple: RoseCouple,
  story: RoseStory,
  countdown: RoseCountdownSection,
  timeline: RoseTimeline,
  venue: RoseVenue,
  gallery: RoseGallery,
  family: RoseFamily,
  footer: RoseFooter,
};
