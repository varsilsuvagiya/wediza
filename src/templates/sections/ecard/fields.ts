import type { CSSProperties } from "react";
import type { SiteLocale, WeddingData } from "../../engine/types";
import { eventDateParts, safeUrl, tr } from "../../engine/style";
import { ecardStrings } from "./strings";

/** Everything a card prints, already localised. Empty strings mean "not given": a card leaves that line out. */
export type CardFields = {
  first: string;
  second: string;
  /** First letters of both names (whole letters with their vowel signs in Gujarati and Hindi). */
  initials: [string, string];
  firstParents: string;
  secondParents: string;
  /** Families or grandparents who invite. */
  hosts: string;
  ceremony: string;
  message: string;
  blessing: string;
  date: { weekday: string; day: string; month: string; year: string; long: string } | null;
  time: string;
  venue: string;
  address: string;
  mapsUrl: string | null;
  contacts: { name: string; phone: string }[];
  /** Couple photo, then the other gallery photos. May be empty: every card must also work without one. */
  photos: string[];
};

const letters = (s: string, locale: SiteLocale) => Array.from(new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(s.trim()), (x) => x.segment);

export function cardFields(data: WeddingData, locale: SiteLocale): CardFields {
  const s = ecardStrings[locale];
  const [a, b] = data.brideFirst ? [data.bride, data.groom] : [data.groom, data.bride];
  const first = tr(a.name, locale);
  const second = tr(b.name, locale);
  // The ceremony is the project's first function; without one, the project's own date and venue are used.
  const event = data.events[0];
  const iso = event?.startsAt ?? (data.date ? `${data.date}T00:00:00+05:30` : null);
  const p = eventDateParts(iso, locale);
  const year = iso ? new Intl.DateTimeFormat(`${locale}-IN`, { timeZone: "Asia/Kolkata", year: "numeric" }).format(new Date(iso)) : "";
  const midnight = !!event?.startsAt && new Date(event.startsAt).toISOString().slice(11, 16) === "18:30"; // 00:00 IST: no time was entered
  const photos = [data.heroImage, ...data.gallery.map((g) => g.url), a.photo, b.photo].filter((u): u is string => !!u);
  const street = event?.venue ? event.address : data.venue?.address;
  // The address is typed once, often in English: look for the city in every language before adding it.
  const cityInStreet = Object.values(data.city).some((c) => c && street?.toLowerCase().includes(c.toLowerCase()));
  return {
    first,
    second,
    initials: [letters(first, locale)[0] ?? "", letters(second, locale)[0] ?? ""],
    firstParents: tr(a.parents, locale),
    secondParents: tr(b.parents, locale),
    hosts: tr(data.grandparents, locale) || data.families.map((f) => tr(f.title, locale)).filter(Boolean).join(" · "),
    ceremony: tr(event?.name, locale) || s.ceremony,
    message: tr(data.invitation, locale) || tr(data.welcome, locale),
    blessing: data.blessing ?? "",
    date: p ? { weekday: p.weekday, day: p.day, month: p.month, year, long: p.date } : null,
    time: event?.startsAt && !midnight ? p?.time ?? "" : "",
    venue: event?.venue || data.venue?.name || "",
    address: [street, cityInStreet ? "" : tr(data.city, locale)].filter(Boolean).join(", "),
    mapsUrl: safeUrl(event?.mapsUrl ?? data.venue?.mapsUrl),
    contacts: data.contacts.slice(0, 2).map(({ name, phone }) => ({ name, phone })),
    photos: [...new Set(photos)],
  };
}

/**
 * Size factor (at most 1) that keeps a text inside the width planned for `room` letters.
 * Use as style={fit(f.first, 8)} with font-size: calc(14cqw * var(--fit)).
 */
export function fit(text: string, room: number): CSSProperties & Record<"--fit", string> {
  const n = letters(text, "en").length;
  return { "--fit": String(n > room ? Math.max(0.42, Math.round((room / n) * 100) / 100) : 1) };
}
