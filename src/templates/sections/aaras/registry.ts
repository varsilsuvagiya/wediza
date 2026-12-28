import type { TemplateSections } from "../extension";
import { AarasCelebrations, AarasClosing, AarasContact, AarasCouple, AarasDate, AarasDress, AarasFamily, AarasGallery, AarasHero, AarasInvitation, AarasReply, AarasRituals, AarasStory, AarasTravel, AarasVenue, AarasWelcome } from "./sections";

/** Aaras sections. All sixteen are its own; the shared fallback design is never used. */
export const aarasSections: TemplateSections = {
  hero: AarasHero,
  welcome: AarasWelcome,
  invitation: AarasInvitation,
  couple: AarasCouple,
  countdown: AarasDate,
  timeline: AarasCelebrations,
  rituals: AarasRituals,
  story: AarasStory,
  gallery: AarasGallery,
  venue: AarasVenue,
  travel: AarasTravel,
  dresscode: AarasDress,
  family: AarasFamily,
  rsvp: AarasReply,
  contact: AarasContact,
  footer: AarasClosing,
};
