import type { TemplateSections } from "../extension";
import { MandvoCelebrations, MandvoClosing, MandvoContact, MandvoCouple, MandvoDate, MandvoDress, MandvoFamily, MandvoGallery, MandvoHero, MandvoInvitation, MandvoReply, MandvoRituals, MandvoStory, MandvoTravel, MandvoVenue, MandvoWelcome } from "./sections";

/** Mandvo sections. All sixteen are its own; the shared fallback design is never used. */
export const mandvoSections: TemplateSections = {
  hero: MandvoHero,
  welcome: MandvoWelcome,
  invitation: MandvoInvitation,
  couple: MandvoCouple,
  countdown: MandvoDate,
  timeline: MandvoCelebrations,
  rituals: MandvoRituals,
  story: MandvoStory,
  gallery: MandvoGallery,
  venue: MandvoVenue,
  travel: MandvoTravel,
  dresscode: MandvoDress,
  family: MandvoFamily,
  rsvp: MandvoReply,
  contact: MandvoContact,
  footer: MandvoClosing,
};
