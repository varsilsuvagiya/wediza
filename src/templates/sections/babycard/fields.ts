import { eventDateParts, tr } from "../../engine/style";
import type { SiteLocale, WeddingData } from "../../engine/types";
import { cardFields, type CardFields } from "../ecard/fields";
import { welcomeBabycards } from "./keys";
import { babycardStrings } from "./strings";

export { fit } from "../ecard/fields";

/**
 * What a baby card prints. `first` is the mother-to-be, `second` the father-to-be (often empty: cards must work with one name).
 * Empty strings mean "not given": a card leaves that line out.
 */
export type BabycardFields = CardFields & {
  /** "Meera & Rohan", or just the mother. */
  names: string;
  /** Line above the names: mother-to-be or parents-to-be (new parents on a welcome card). */
  honour: string;
  /** Opening line: a little one is on the way, or welcome. */
  opening: string;
  /** Event day as YYYY-MM-DD in India, for a month grid. */
  isoDay: string | null;
  /** Every function with its time (at most 3), for cards that list them. */
  functions: { name: string; time: string }[];
};

export function babycardFields(data: WeddingData, locale: SiteLocale, key: string): BabycardFields {
  const s = babycardStrings[locale];
  const f = cardFields(data, locale);
  const welcome = welcomeBabycards.includes(key);
  const iso = data.events[0]?.startsAt ?? null;
  return {
    ...f,
    ceremony: tr(data.events[0]?.name, locale) || (welcome ? s.welcomeCeremony : s.ceremony),
    names: [f.first, f.second].filter(Boolean).join(" & "),
    honour: welcome ? s.newParents : f.second ? s.parentsToBe : s.motherToBe,
    opening: welcome ? s.welcomeBaby : s.littleOne,
    isoDay: iso ? new Date(new Date(iso).getTime() + 19_800_000).toISOString().slice(0, 10) : data.date,
    functions: data.events.slice(0, 3).map((e) => {
      const noTime = !e.startsAt || new Date(e.startsAt).toISOString().slice(11, 16) === "18:30"; // 00:00 IST: no time was entered
      return { name: tr(e.name, locale), time: noTime ? "" : eventDateParts(e.startsAt, locale)?.time ?? "" };
    }).filter((e) => e.name),
  };
}
