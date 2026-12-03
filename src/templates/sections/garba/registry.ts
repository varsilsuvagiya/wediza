import type { TemplateSections } from "../extension";
import { GarbaCountdown, GarbaEvents, GarbaFamilies, GarbaFinale, GarbaGallery, GarbaHero, GarbaRaas, GarbaRsvp, GarbaStory, GarbaTravel, GarbaVenue } from "./sections";

/** Garba Nights section designs. The guest circle takes the engine's "rituals" slot; welcome, invitation, couple, contact and dress code are not part of this design. */
export const garbaSections: TemplateSections = {
  hero: GarbaHero,
  story: GarbaStory,
  rituals: GarbaRaas,
  countdown: GarbaCountdown,
  timeline: GarbaEvents,
  family: GarbaFamilies,
  gallery: GarbaGallery,
  venue: GarbaVenue,
  travel: GarbaTravel,
  rsvp: GarbaRsvp,
  footer: GarbaFinale,
};
