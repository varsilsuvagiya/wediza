import { tr } from "../../engine/style";
import type { SectionProps } from "../shared";
import { CultureCountdown, CultureEvents, CultureFamilies, CultureFinale, CultureGallery, CultureHero, CultureRsvp, CultureStory, CultureTravel, CultureVenue } from "../dsi/culture/sections";
import { dateShort } from "../dsi/format";
import { garbaCopy } from "./strings";
import { Raas } from "./raas";

const copy = (p: SectionProps) => garbaCopy[p.locale];

/** Garba Nights has up to 8 guests per reply (the original's setting). */
const MAX_GUESTS = 8;

export const GarbaHero = (p: SectionProps) => <CultureHero p={p} c={copy(p)} preset="beat" art={<div className="rays" aria-hidden="true" />} />;
export const GarbaStory = (p: SectionProps) => <CultureStory p={p} c={copy(p)} />;
export const GarbaCountdown = (p: SectionProps) => <CultureCountdown p={p} c={copy(p)} material="rangoli" />;
export const GarbaEvents = (p: SectionProps) => <CultureEvents p={p} c={copy(p)} />;
export const GarbaFamilies = (p: SectionProps) => <CultureFamilies p={p} c={copy(p)} />;
export const GarbaGallery = (p: SectionProps) => <CultureGallery p={p} c={copy(p)} />;
export const GarbaVenue = (p: SectionProps) => <CultureVenue p={p} c={copy(p)} />;
export const GarbaTravel = (p: SectionProps) => <CultureTravel p={p} c={copy(p)} />;
export const GarbaRsvp = (p: SectionProps) => <CultureRsvp p={p} c={copy(p)} maxGuests={MAX_GUESTS} />;
export const GarbaFinale = (p: SectionProps) => <CultureFinale p={p} c={copy(p)} art={<div className="bandhani" aria-hidden="true" />} />;

/**
 * The guest circle (shown where the engine has "rituals"): the couple's names in the middle, guests dancing round.
 * It starts from `data.circle`, or the names of the family members when the couple gave no list.
 */
export function GarbaRaas(p: SectionProps) {
  const c = copy(p);
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const seed = (p.data.circle?.length ? p.data.circle : p.data.families.flatMap((f) => f.members)).slice(0, 12);
  return (
    <Raas
      kicker={c.raasKicker}
      title={c.raasTitle}
      lead={c.raasLead}
      core={`${groom} & ${bride}`}
      coreSub={p.data.date ? dateShort(p.data.date) : ""}
      placeholder={c.raasPlaceholder}
      button={c.raasButton}
      added={c.raasAdded}
      names={seed}
    />
  );
}
