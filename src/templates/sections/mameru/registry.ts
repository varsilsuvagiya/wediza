import type { TemplateSections } from "../extension";
import { MameruCelebrations, MameruClosing, MameruContact, MameruCouple, MameruDate, MameruDress, MameruFamily, MameruGallery, MameruHero, MameruInvitation, MameruReply, MameruRituals, MameruStory, MameruTravel, MameruVenue, MameruWelcome } from "./sections";

/** Mameru sections. All sixteen are its own; the shared fallback design is never used. */
export const mameruSections: TemplateSections = {
  hero: MameruHero,
  welcome: MameruWelcome,
  invitation: MameruInvitation,
  couple: MameruCouple,
  countdown: MameruDate,
  timeline: MameruCelebrations,
  rituals: MameruRituals,
  story: MameruStory,
  gallery: MameruGallery,
  venue: MameruVenue,
  travel: MameruTravel,
  dresscode: MameruDress,
  family: MameruFamily,
  rsvp: MameruReply,
  contact: MameruContact,
  footer: MameruClosing,
};
