import type { TemplateSections } from "../extension";
import { VelvetCountdown, VelvetCouple, VelvetEvents, VelvetFamilies, VelvetFinale, VelvetGallery, VelvetHero, VelvetInvite, VelvetRsvp, VelvetStory, VelvetVenue } from "./sections";

/** The Velvet Box section designs. Welcome, contact, rituals, dress code and travel are not part of this design. */
export const velvetboxSections: TemplateSections = {
  hero: VelvetHero,
  invitation: VelvetInvite,
  countdown: VelvetCountdown,
  couple: VelvetCouple,
  family: VelvetFamilies,
  timeline: VelvetEvents,
  story: VelvetStory,
  gallery: VelvetGallery,
  venue: VelvetVenue,
  rsvp: VelvetRsvp,
  footer: VelvetFinale,
};
