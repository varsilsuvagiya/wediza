import type { TemplateSections } from "../extension";
import { AndaazHero } from "./hero";
import { AndaazRsvp } from "./rsvp";
import {
  AndaazCountdown,
  AndaazCouple,
  AndaazFamily,
  AndaazFooter,
  AndaazGallery,
  AndaazInvitation,
  AndaazStory,
  AndaazTimeline,
  AndaazVenue,
  AndaazWelcome,
} from "./sections";

/** Custom Andaaz sections; RSVP, contact, rituals and travel use the shared wedding components. */
export const andaazSections: TemplateSections = {
  hero: AndaazHero,
  welcome: AndaazWelcome,
  invitation: AndaazInvitation,
  couple: AndaazCouple,
  story: AndaazStory,
  countdown: AndaazCountdown,
  timeline: AndaazTimeline,
  venue: AndaazVenue,
  family: AndaazFamily,
  gallery: AndaazGallery,
  rsvp: AndaazRsvp,
  footer: AndaazFooter,
};
