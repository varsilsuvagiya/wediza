import type { TemplateSections } from "../extension";
import {
  BellissimoCountdown,
  BellissimoCouple,
  BellissimoFamily,
  BellissimoFooter,
  BellissimoGallery,
  BellissimoHero,
  BellissimoInvitation,
  BellissimoStory,
  BellissimoTimeline,
  BellissimoVenue,
  BellissimoWelcome,
} from "./sections";

/** Bellissimo section designs. RSVP, contact, rituals, dress code and travel fall back to the shared "noor" design. */
export const bellissimoSections: TemplateSections = {
  hero: BellissimoHero,
  welcome: BellissimoWelcome,
  invitation: BellissimoInvitation,
  couple: BellissimoCouple,
  story: BellissimoStory,
  countdown: BellissimoCountdown,
  timeline: BellissimoTimeline,
  venue: BellissimoVenue,
  family: BellissimoFamily,
  gallery: BellissimoGallery,
  footer: BellissimoFooter,
};
