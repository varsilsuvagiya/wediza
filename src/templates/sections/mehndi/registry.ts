import type { TemplateSections } from "../extension";
import { MehndiCelebrations, MehndiClosing, MehndiContact, MehndiCouple, MehndiDate, MehndiDress, MehndiFamily, MehndiGallery, MehndiHero, MehndiInvitation, MehndiReply, MehndiRituals, MehndiStory, MehndiTravel, MehndiVenue, MehndiWelcome } from "./sections";

/** Mehndi sections. All sixteen are its own; the shared fallback design is never used. */
export const mehndiSections: TemplateSections = {
  hero: MehndiHero,
  welcome: MehndiWelcome,
  invitation: MehndiInvitation,
  couple: MehndiCouple,
  countdown: MehndiDate,
  timeline: MehndiCelebrations,
  rituals: MehndiRituals,
  story: MehndiStory,
  gallery: MehndiGallery,
  venue: MehndiVenue,
  travel: MehndiTravel,
  dresscode: MehndiDress,
  family: MehndiFamily,
  rsvp: MehndiReply,
  contact: MehndiContact,
  footer: MehndiClosing,
};
