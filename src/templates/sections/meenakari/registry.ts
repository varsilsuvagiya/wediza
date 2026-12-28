import type { TemplateSections } from "../extension";
import { MeenakariCelebrations, MeenakariClosing, MeenakariContact, MeenakariCouple, MeenakariDate, MeenakariDress, MeenakariFamily, MeenakariGallery, MeenakariHero, MeenakariInvitation, MeenakariReply, MeenakariRituals, MeenakariStory, MeenakariTravel, MeenakariVenue, MeenakariWelcome } from "./sections";

/** Meenakari sections. All sixteen are its own; the shared fallback design is never used. */
export const meenakariSections: TemplateSections = {
  hero: MeenakariHero,
  welcome: MeenakariWelcome,
  invitation: MeenakariInvitation,
  couple: MeenakariCouple,
  countdown: MeenakariDate,
  timeline: MeenakariCelebrations,
  rituals: MeenakariRituals,
  story: MeenakariStory,
  gallery: MeenakariGallery,
  venue: MeenakariVenue,
  travel: MeenakariTravel,
  dresscode: MeenakariDress,
  family: MeenakariFamily,
  rsvp: MeenakariReply,
  contact: MeenakariContact,
  footer: MeenakariClosing,
};
