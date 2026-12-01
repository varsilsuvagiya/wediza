import type { TemplateSections } from "../extension";
import {
  IvoryCountdownSection,
  IvoryCouple,
  IvoryFamily,
  IvoryFooter,
  IvoryGallery,
  IvoryHero,
  IvoryInvitation,
  IvoryStory,
  IvoryTimeline,
  IvoryVenue,
} from "./sections";

/** Ivory Dynasty section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const ivorySections: TemplateSections = {
  hero: IvoryHero,
  invitation: IvoryInvitation,
  couple: IvoryCouple,
  story: IvoryStory,
  countdown: IvoryCountdownSection,
  timeline: IvoryTimeline,
  venue: IvoryVenue,
  gallery: IvoryGallery,
  family: IvoryFamily,
  footer: IvoryFooter,
};
