import type { TemplateSections } from "../extension";
import { PatangCelebrations, PatangClosing, PatangContact, PatangCouple, PatangDate, PatangDress, PatangFamily, PatangGallery, PatangHero, PatangInvitation, PatangReply, PatangRituals, PatangStory, PatangTravel, PatangVenue, PatangWelcome } from "./sections";

/** Patang sections. All sixteen are its own; the shared fallback design is never used. */
export const patangSections: TemplateSections = {
  hero: PatangHero,
  welcome: PatangWelcome,
  invitation: PatangInvitation,
  couple: PatangCouple,
  countdown: PatangDate,
  timeline: PatangCelebrations,
  rituals: PatangRituals,
  story: PatangStory,
  gallery: PatangGallery,
  venue: PatangVenue,
  travel: PatangTravel,
  dresscode: PatangDress,
  family: PatangFamily,
  rsvp: PatangReply,
  contact: PatangContact,
  footer: PatangClosing,
};
