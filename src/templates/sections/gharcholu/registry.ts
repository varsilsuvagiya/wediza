import type { TemplateSections } from "../extension";
import { GharcholuCelebrations, GharcholuClosing, GharcholuContact, GharcholuCouple, GharcholuDate, GharcholuDress, GharcholuFamily, GharcholuGallery, GharcholuHero, GharcholuInvitation, GharcholuReply, GharcholuRituals, GharcholuStory, GharcholuTravel, GharcholuVenue, GharcholuWelcome } from "./sections";

/** Gharcholu sections. All sixteen are its own; the shared fallback design is never used. */
export const gharcholuSections: TemplateSections = {
  hero: GharcholuHero,
  welcome: GharcholuWelcome,
  invitation: GharcholuInvitation,
  couple: GharcholuCouple,
  countdown: GharcholuDate,
  timeline: GharcholuCelebrations,
  rituals: GharcholuRituals,
  story: GharcholuStory,
  gallery: GharcholuGallery,
  venue: GharcholuVenue,
  travel: GharcholuTravel,
  dresscode: GharcholuDress,
  family: GharcholuFamily,
  rsvp: GharcholuReply,
  contact: GharcholuContact,
  footer: GharcholuClosing,
};
