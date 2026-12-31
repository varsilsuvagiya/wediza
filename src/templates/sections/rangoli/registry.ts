import type { TemplateSections } from "../extension";
import { RangoliCelebrations, RangoliClosing, RangoliContact, RangoliCouple, RangoliDate, RangoliDress, RangoliFamily, RangoliGallery, RangoliHero, RangoliInvitation, RangoliReply, RangoliRituals, RangoliStory, RangoliTravel, RangoliVenue, RangoliWelcome } from "./sections";

/** Rangoli sections. All sixteen are its own; the shared fallback design is never used. */
export const rangoliSections: TemplateSections = {
  hero: RangoliHero,
  welcome: RangoliWelcome,
  invitation: RangoliInvitation,
  couple: RangoliCouple,
  countdown: RangoliDate,
  timeline: RangoliCelebrations,
  rituals: RangoliRituals,
  story: RangoliStory,
  gallery: RangoliGallery,
  venue: RangoliVenue,
  travel: RangoliTravel,
  dresscode: RangoliDress,
  family: RangoliFamily,
  rsvp: RangoliReply,
  contact: RangoliContact,
  footer: RangoliClosing,
};
