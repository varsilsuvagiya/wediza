import type { TemplateSections } from "../extension";
import { GajaCelebrations, GajaClosing, GajaContact, GajaCouple, GajaDate, GajaDress, GajaFamily, GajaGallery, GajaHero, GajaInvitation, GajaReply, GajaRituals, GajaStory, GajaTravel, GajaVenue, GajaWelcome } from "./sections";

/** Gaja sections. All sixteen are its own; the shared fallback design is never used. */
export const gajaSections: TemplateSections = {
  hero: GajaHero,
  welcome: GajaWelcome,
  invitation: GajaInvitation,
  couple: GajaCouple,
  countdown: GajaDate,
  timeline: GajaCelebrations,
  rituals: GajaRituals,
  story: GajaStory,
  gallery: GajaGallery,
  venue: GajaVenue,
  travel: GajaTravel,
  dresscode: GajaDress,
  family: GajaFamily,
  rsvp: GajaReply,
  contact: GajaContact,
  footer: GajaClosing,
};
