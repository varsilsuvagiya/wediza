import type { TemplateSections } from "../extension";
import {
  OrchidCountdownSection,
  OrchidCouple,
  OrchidFamily,
  OrchidFooter,
  OrchidGallery,
  OrchidHero,
  OrchidStory,
  OrchidTimeline,
  OrchidVenue,
} from "./sections";

/** Orchid Elegance section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const orchidSections: TemplateSections = {
  hero: OrchidHero,
  couple: OrchidCouple,
  story: OrchidStory,
  timeline: OrchidTimeline,
  countdown: OrchidCountdownSection,
  venue: OrchidVenue,
  gallery: OrchidGallery,
  family: OrchidFamily,
  footer: OrchidFooter,
};
