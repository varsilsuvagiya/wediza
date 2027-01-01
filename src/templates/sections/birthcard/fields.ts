import { eventDateParts, tr } from "../../engine/style";
import type { SiteLocale, WeddingData } from "../../engine/types";
import { cardFields, type CardFields } from "../ecard/fields";
import { genderOf, type BirthcardKey } from "./keys";
import { birthcardStrings } from "./strings";

export { fit } from "../ecard/fields";

type DateParts = NonNullable<CardFields["date"]>;

/**
 * What a birth card prints. Empty strings, null and missing list entries mean "not given": a card leaves that out, label included.
 * The birth date is the project's own date; the celebration (optional) is its first function. The two are never mixed.
 */
export type BirthcardFields = {
  gender: "boy" | "girl";
  /** The biggest words of the card: "It's a Boy!" or "It's a Girl!". The baby's name is never printed, by decision of the studio. */
  title: string;
  /** Small line above the title: "Our little one is here". Never empty. */
  kicker: string;
  born: DateParts | null;
  /** Time of birth, for display, and as numbers for a drawn clock. */
  bornTime: string;
  clock: { h: number; m: number } | null;
  /** Given facts only, in order: time, weight, length. 0 to 3 entries. */
  facts: { key: "time" | "weight" | "length"; label: string; value: string }[];
  parents: string;
  grandparents: string;
  message: string;
  blessing: string;
  /** The party, only when the family is hosting one. */
  event: { title: string; date: DateParts | null; time: string; venue: string; address: string } | null;
  mapsUrl: string | null;
  contacts: CardFields["contacts"];
  /** Baby's photo. Every card must also work without one. */
  photo: string | null;
  /** CSS object-position for the photo, so that a face is not cut off. */
  photoPosition: string;
};

export function birthcardFields(data: WeddingData, locale: SiteLocale, key: BirthcardKey): BirthcardFields {
  const s = birthcardStrings[locale];
  const b = data.birth ?? {};
  const gender = b.gender ?? genderOf(key);
  const own = cardFields({ ...data, events: [], venue: null }, locale); // the birth
  const first = data.events[0];
  const party = first && (first.startsAt || first.venue) ? cardFields({ ...data, venue: null }, locale) : null;
  const [, hh, mm] = /^(\d{2}):(\d{2})/.exec(b.time ?? "") ?? [];
  const bornTime = hh ? eventDateParts(`${data.date ?? "2026-01-01"}T${hh}:${mm}:00+05:30`, locale)?.time ?? "" : "";
  const facts: BirthcardFields["facts"] = [
    { key: "time", label: s.time, value: bornTime },
    { key: "weight", label: s.weight, value: tr(b.weight, locale) },
    { key: "length", label: s.length, value: tr(b.length, locale) },
  ];
  return {
    gender,
    title: s[gender],
    kicker: s.arrived,
    born: own.date,
    bornTime,
    clock: hh ? { h: Number(hh), m: Number(mm) } : null,
    facts: facts.filter((x) => x.value),
    parents: own.firstParents,
    grandparents: own.hosts,
    message: own.message,
    blessing: own.blessing,
    event: party && { title: tr(first.name, locale) || s.celebration, date: first.startsAt ? party.date : null, time: party.time, venue: party.venue, address: first.venue ? party.address : "" },
    mapsUrl: party?.mapsUrl ?? null,
    contacts: party ? own.contacts : [],
    photo: own.photos[0] ?? null,
    photoPosition: { top: "50% 12%", middle: "50% 50%", bottom: "50% 88%" }[b.photoPosition ?? "middle"],
  };
}
