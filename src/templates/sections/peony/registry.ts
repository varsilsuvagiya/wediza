import type { TemplateSections } from "../extension";
import {
  PeonyCountdownSection,
  PeonyCouple,
  PeonyFamily,
  PeonyFooter,
  PeonyGallery,
  PeonyHero,
  PeonyStory,
  PeonyTimeline,
  PeonyVenue,
} from "./sections";

/** Blush Bloom section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const peonySections: TemplateSections = {
  hero: PeonyHero,
  couple: PeonyCouple,
  story: PeonyStory,
  countdown: PeonyCountdownSection,
  timeline: PeonyTimeline,
  venue: PeonyVenue,
  gallery: PeonyGallery,
  family: PeonyFamily,
  footer: PeonyFooter,
};
