import type { TemplateSections } from "../extension";
import {
  CathedralCountdown,
  CathedralFooter,
  CathedralGallery,
  CathedralHero,
  CathedralInvitation,
  CathedralTimeline,
  CathedralVenue,
} from "./sections";

/** Cathedral section designs. The rest (couple, story, family, RSVP, contact…) fall back to the shared "shwet" design. */
export const cathedralSections: TemplateSections = {
  hero: CathedralHero,
  invitation: CathedralInvitation,
  countdown: CathedralCountdown,
  timeline: CathedralTimeline,
  venue: CathedralVenue,
  gallery: CathedralGallery,
  footer: CathedralFooter,
};
