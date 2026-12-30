import type { TemplateSections } from "../extension";
import { MorCelebrations, MorClosing, MorContact, MorCouple, MorDate, MorDress, MorFamily, MorGallery, MorHero, MorInvitation, MorReply, MorRituals, MorStory, MorTravel, MorVenue, MorWelcome } from "./sections";

/** Mor sections. All sixteen are its own; the shared fallback design is never used. */
export const morSections: TemplateSections = {
  hero: MorHero,
  welcome: MorWelcome,
  invitation: MorInvitation,
  couple: MorCouple,
  countdown: MorDate,
  timeline: MorCelebrations,
  rituals: MorRituals,
  story: MorStory,
  gallery: MorGallery,
  venue: MorVenue,
  travel: MorTravel,
  dresscode: MorDress,
  family: MorFamily,
  rsvp: MorReply,
  contact: MorContact,
  footer: MorClosing,
};
