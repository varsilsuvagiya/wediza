import type { TemplateSections } from "../extension";
import { SaptapadiCelebrations, SaptapadiClosing, SaptapadiContact, SaptapadiCouple, SaptapadiDate, SaptapadiDress, SaptapadiFamily, SaptapadiGallery, SaptapadiHero, SaptapadiInvitation, SaptapadiReply, SaptapadiRituals, SaptapadiStory, SaptapadiTravel, SaptapadiVenue, SaptapadiWelcome } from "./sections";

/** Saptapadi sections. All sixteen are its own; the shared fallback design is never used. */
export const saptapadiSections: TemplateSections = {
  hero: SaptapadiHero,
  welcome: SaptapadiWelcome,
  invitation: SaptapadiInvitation,
  couple: SaptapadiCouple,
  countdown: SaptapadiDate,
  timeline: SaptapadiCelebrations,
  rituals: SaptapadiRituals,
  story: SaptapadiStory,
  gallery: SaptapadiGallery,
  venue: SaptapadiVenue,
  travel: SaptapadiTravel,
  dresscode: SaptapadiDress,
  family: SaptapadiFamily,
  rsvp: SaptapadiReply,
  contact: SaptapadiContact,
  footer: SaptapadiClosing,
};
