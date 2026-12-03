import type { TemplateSections } from "../extension";
import { AyodhyaCountdown, AyodhyaCouple, AyodhyaEvents, AyodhyaFamilies, AyodhyaFinale, AyodhyaGallery, AyodhyaHero, AyodhyaInvite, AyodhyaRsvp, AyodhyaStory, AyodhyaVenue } from "./sections";

/** Ayodhya section designs. Welcome, contact, rituals, dress code and travel are not part of this design. */
export const ayodhyaSections: TemplateSections = {
  hero: AyodhyaHero,
  invitation: AyodhyaInvite,
  countdown: AyodhyaCountdown,
  couple: AyodhyaCouple,
  family: AyodhyaFamilies,
  timeline: AyodhyaEvents,
  story: AyodhyaStory,
  gallery: AyodhyaGallery,
  venue: AyodhyaVenue,
  rsvp: AyodhyaRsvp,
  footer: AyodhyaFinale,
};
