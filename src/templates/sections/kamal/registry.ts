import type { TemplateSections } from "../extension";
import { KamalCelebrations, KamalClosing, KamalContact, KamalCouple, KamalDate, KamalDress, KamalFamily, KamalGallery, KamalHero, KamalInvitation, KamalReply, KamalRituals, KamalStory, KamalTravel, KamalVenue, KamalWelcome } from "./sections";

/** Kamal sections. All sixteen are its own; the shared fallback design is never used. */
export const kamalSections: TemplateSections = {
  hero: KamalHero,
  welcome: KamalWelcome,
  invitation: KamalInvitation,
  couple: KamalCouple,
  countdown: KamalDate,
  timeline: KamalCelebrations,
  rituals: KamalRituals,
  story: KamalStory,
  gallery: KamalGallery,
  venue: KamalVenue,
  travel: KamalTravel,
  dresscode: KamalDress,
  family: KamalFamily,
  rsvp: KamalReply,
  contact: KamalContact,
  footer: KamalClosing,
};
