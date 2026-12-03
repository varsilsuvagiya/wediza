import type { TemplateSections } from "../extension";
import { PalaceCountdown, PalaceFamily, PalaceFooter, PalaceGallery, PalaceHero, PalaceRsvp, PalaceStory, PalaceTimeline, PalaceTravel, PalaceVenue } from "./sections";

/** Royal Palace section designs. Welcome, invitation, couple, contact, rituals and dress code are not part of this design. */
export const palaceSections: TemplateSections = {
  hero: PalaceHero,
  story: PalaceStory,
  countdown: PalaceCountdown,
  timeline: PalaceTimeline,
  family: PalaceFamily,
  gallery: PalaceGallery,
  venue: PalaceVenue,
  travel: PalaceTravel,
  rsvp: PalaceRsvp,
  footer: PalaceFooter,
};
