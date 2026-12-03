import type { TemplateSections } from "../extension";
import { SheeshCountdown, SheeshEvents, SheeshFamilies, SheeshFinale, SheeshGallery, SheeshHero, SheeshInvite, SheeshRsvp, SheeshStory, SheeshVenue } from "./sections";

/** The Sheesh Mahal section designs. Welcome, couple, contact, rituals, dress code and travel are not part of this design. */
export const sheeshmahalSections: TemplateSections = {
  hero: SheeshHero,
  invitation: SheeshInvite,
  timeline: SheeshEvents,
  countdown: SheeshCountdown,
  story: SheeshStory,
  gallery: SheeshGallery,
  family: SheeshFamilies,
  venue: SheeshVenue,
  rsvp: SheeshRsvp,
  footer: SheeshFinale,
};
