import type { TemplateSections } from "../extension";
import { AbhlaCelebrations, AbhlaClosing, AbhlaContact, AbhlaCouple, AbhlaDate, AbhlaDress, AbhlaFamily, AbhlaGallery, AbhlaHero, AbhlaInvitation, AbhlaReply, AbhlaRituals, AbhlaStory, AbhlaTravel, AbhlaVenue, AbhlaWelcome } from "./sections";

/** Abhla sections. All sixteen are its own; the shared fallback design is never used. */
export const abhlaSections: TemplateSections = {
  hero: AbhlaHero,
  welcome: AbhlaWelcome,
  invitation: AbhlaInvitation,
  couple: AbhlaCouple,
  countdown: AbhlaDate,
  timeline: AbhlaCelebrations,
  rituals: AbhlaRituals,
  story: AbhlaStory,
  gallery: AbhlaGallery,
  venue: AbhlaVenue,
  travel: AbhlaTravel,
  dresscode: AbhlaDress,
  family: AbhlaFamily,
  rsvp: AbhlaReply,
  contact: AbhlaContact,
  footer: AbhlaClosing,
};
