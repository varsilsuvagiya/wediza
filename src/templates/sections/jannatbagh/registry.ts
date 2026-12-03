import type { TemplateSections } from "../extension";
import { JannatCountdown, JannatCouple, JannatEvents, JannatFamilies, JannatFinale, JannatGallery, JannatHero, JannatInvite, JannatRsvp, JannatStory, JannatVenue } from "./sections";

/** Jannat Bagh section designs. Welcome, contact, rituals, dress code and travel are not part of this design. */
export const jannatbagSections: TemplateSections = {
  hero: JannatHero,
  invitation: JannatInvite,
  countdown: JannatCountdown,
  couple: JannatCouple,
  family: JannatFamilies,
  timeline: JannatEvents,
  story: JannatStory,
  gallery: JannatGallery,
  venue: JannatVenue,
  rsvp: JannatRsvp,
  footer: JannatFinale,
};
