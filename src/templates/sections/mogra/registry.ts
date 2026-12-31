import type { TemplateSections } from "../extension";
import { MograCelebrations, MograClosing, MograContact, MograCouple, MograDate, MograDress, MograFamily, MograGallery, MograHero, MograInvitation, MograReply, MograRituals, MograStory, MograTravel, MograVenue, MograWelcome } from "./sections";

/** Mogra sections. All sixteen are its own; the shared fallback design is never used. */
export const mograSections: TemplateSections = {
  hero: MograHero,
  welcome: MograWelcome,
  invitation: MograInvitation,
  couple: MograCouple,
  countdown: MograDate,
  timeline: MograCelebrations,
  rituals: MograRituals,
  story: MograStory,
  gallery: MograGallery,
  venue: MograVenue,
  travel: MograTravel,
  dresscode: MograDress,
  family: MograFamily,
  rsvp: MograReply,
  contact: MograContact,
  footer: MograClosing,
};
