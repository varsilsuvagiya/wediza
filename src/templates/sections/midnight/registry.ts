import type { TemplateSections } from "../extension";
import { MidnightCountdown, MidnightCouple, MidnightFamily, MidnightFooter, MidnightGallery, MidnightHero, MidnightInvitation, MidnightStory, MidnightTimeline, MidnightVenue } from "./sections";

/** Midnight Royale section designs. Sections not listed (rsvp, contact, ...) fall back to the "noor" design. */
export const midnightSections: TemplateSections = {
  hero: MidnightHero,
  invitation: MidnightInvitation,
  couple: MidnightCouple,
  story: MidnightStory,
  countdown: MidnightCountdown,
  timeline: MidnightTimeline,
  venue: MidnightVenue,
  gallery: MidnightGallery,
  family: MidnightFamily,
  footer: MidnightFooter,
};
