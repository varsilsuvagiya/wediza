import type { TemplateSections } from "../extension";
import { AgniCelebrations, AgniClosing, AgniContact, AgniCouple, AgniDate, AgniDress, AgniFamily, AgniGallery, AgniHero, AgniInvitation, AgniReply, AgniRituals, AgniStory, AgniTravel, AgniVenue, AgniWelcome } from "./sections";

/** Agni sections. All sixteen are its own; the shared fallback design is never used. */
export const agniSections: TemplateSections = {
  hero: AgniHero,
  welcome: AgniWelcome,
  invitation: AgniInvitation,
  couple: AgniCouple,
  countdown: AgniDate,
  timeline: AgniCelebrations,
  rituals: AgniRituals,
  story: AgniStory,
  gallery: AgniGallery,
  venue: AgniVenue,
  travel: AgniTravel,
  dresscode: AgniDress,
  family: AgniFamily,
  rsvp: AgniReply,
  contact: AgniContact,
  footer: AgniClosing,
};
