import type { TemplateSections } from "../extension";
import { VarghodoCelebrations, VarghodoClosing, VarghodoContact, VarghodoCouple, VarghodoDate, VarghodoDress, VarghodoFamily, VarghodoGallery, VarghodoHero, VarghodoInvitation, VarghodoReply, VarghodoRituals, VarghodoStory, VarghodoTravel, VarghodoVenue, VarghodoWelcome } from "./sections";

/** Varghodo sections. All sixteen are its own; the shared fallback design is never used. */
export const varghodoSections: TemplateSections = {
  hero: VarghodoHero,
  welcome: VarghodoWelcome,
  invitation: VarghodoInvitation,
  couple: VarghodoCouple,
  countdown: VarghodoDate,
  timeline: VarghodoCelebrations,
  rituals: VarghodoRituals,
  story: VarghodoStory,
  gallery: VarghodoGallery,
  venue: VarghodoVenue,
  travel: VarghodoTravel,
  dresscode: VarghodoDress,
  family: VarghodoFamily,
  rsvp: VarghodoReply,
  contact: VarghodoContact,
  footer: VarghodoClosing,
};
