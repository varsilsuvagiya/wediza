import type { TemplateSections } from "../extension";
import { DivaCelebrations, DivaClosing, DivaContact, DivaCouple, DivaDate, DivaDress, DivaFamily, DivaGallery, DivaHero, DivaInvitation, DivaReply, DivaRituals, DivaStory, DivaTravel, DivaVenue, DivaWelcome } from "./sections";

/** Diva sections. All sixteen are its own; the shared fallback design is never used. */
export const divaSections: TemplateSections = {
  hero: DivaHero,
  welcome: DivaWelcome,
  invitation: DivaInvitation,
  couple: DivaCouple,
  countdown: DivaDate,
  timeline: DivaCelebrations,
  rituals: DivaRituals,
  story: DivaStory,
  gallery: DivaGallery,
  venue: DivaVenue,
  travel: DivaTravel,
  dresscode: DivaDress,
  family: DivaFamily,
  rsvp: DivaReply,
  contact: DivaContact,
  footer: DivaClosing,
};
