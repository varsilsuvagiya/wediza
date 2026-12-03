import type { TemplateSections } from "../extension";
import { SafedCountdown, SafedCouple, SafedEvents, SafedFamilies, SafedFinale, SafedGallery, SafedHero, SafedInvite, SafedRsvp, SafedStory, SafedVenue } from "./sections";

/** The Safed Rann section designs. Welcome, contact, rituals, dress code and travel are not part of this design. */
export const safedrannSections: TemplateSections = {
  hero: SafedHero,
  invitation: SafedInvite,
  countdown: SafedCountdown,
  couple: SafedCouple,
  family: SafedFamilies,
  timeline: SafedEvents,
  story: SafedStory,
  gallery: SafedGallery,
  venue: SafedVenue,
  rsvp: SafedRsvp,
  footer: SafedFinale,
};
