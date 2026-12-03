import type { TemplateSections } from "../extension";
import { HaveliCountdown, HaveliCouple, HaveliEvents, HaveliFamilies, HaveliFinale, HaveliGallery, HaveliHero, HaveliInvite, HaveliRsvp, HaveliStory, HaveliVenue } from "./sections";

/** Haveli Gramophone section designs. Welcome, contact, rituals, dress code and travel are not part of this design. */
export const haveliSections: TemplateSections = {
  hero: HaveliHero,
  invitation: HaveliInvite,
  countdown: HaveliCountdown,
  couple: HaveliCouple,
  family: HaveliFamilies,
  timeline: HaveliEvents,
  story: HaveliStory,
  gallery: HaveliGallery,
  venue: HaveliVenue,
  rsvp: HaveliRsvp,
  footer: HaveliFinale,
};
