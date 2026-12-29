import type { TemplateSections } from "../extension";
import { KankavatiCelebrations, KankavatiClosing, KankavatiContact, KankavatiCouple, KankavatiDate, KankavatiDress, KankavatiFamily, KankavatiGallery, KankavatiHero, KankavatiInvitation, KankavatiReply, KankavatiRituals, KankavatiStory, KankavatiTravel, KankavatiVenue, KankavatiWelcome } from "./sections";

/** Kankavati sections. All sixteen are its own; the shared fallback design is never used. */
export const kankavatiSections: TemplateSections = {
  hero: KankavatiHero,
  welcome: KankavatiWelcome,
  invitation: KankavatiInvitation,
  couple: KankavatiCouple,
  countdown: KankavatiDate,
  timeline: KankavatiCelebrations,
  rituals: KankavatiRituals,
  story: KankavatiStory,
  gallery: KankavatiGallery,
  venue: KankavatiVenue,
  travel: KankavatiTravel,
  dresscode: KankavatiDress,
  family: KankavatiFamily,
  rsvp: KankavatiReply,
  contact: KankavatiContact,
  footer: KankavatiClosing,
};
