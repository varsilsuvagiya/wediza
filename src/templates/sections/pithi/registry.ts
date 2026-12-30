import type { TemplateSections } from "../extension";
import { PithiCelebrations, PithiClosing, PithiContact, PithiCouple, PithiDate, PithiDress, PithiFamily, PithiGallery, PithiHero, PithiInvitation, PithiReply, PithiRituals, PithiStory, PithiTravel, PithiVenue, PithiWelcome } from "./sections";

/** Pithi sections. All sixteen are its own; the shared fallback design is never used. */
export const pithiSections: TemplateSections = {
  hero: PithiHero,
  welcome: PithiWelcome,
  invitation: PithiInvitation,
  couple: PithiCouple,
  countdown: PithiDate,
  timeline: PithiCelebrations,
  rituals: PithiRituals,
  story: PithiStory,
  gallery: PithiGallery,
  venue: PithiVenue,
  travel: PithiTravel,
  dresscode: PithiDress,
  family: PithiFamily,
  rsvp: PithiReply,
  contact: PithiContact,
  footer: PithiClosing,
};
