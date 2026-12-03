import type { SiteLocale, WeddingData } from "../../engine/types";

/** Date, time and name helpers shared by the Dil Se Invite template ports (all dates in IST, as in the originals). */

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Five" in English up to ten (as in the original "Five days of joy"), digits otherwise and in other languages. */
export function eventsCount(n: number, locale: SiteLocale): string {
  return locale === "en" && n >= 1 && n <= 10 ? NUMBER_WORDS[n] : String(n);
}

const IST = "Asia/Kolkata";
const fmt = (locale: SiteLocale, o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: IST }).format(d);

/** "14 · December · 2026" */
export function dateText(ymd: string, locale: SiteLocale): string {
  const d = new Date(`${ymd}T12:00:00+05:30`);
  return [fmt(locale, { day: "numeric" }, d), fmt(locale, { month: "long" }, d), fmt(locale, { year: "numeric" }, d)].join(" · ");
}

/** "14 · 12 · 2026" */
export function dateShort(ymd: string): string {
  const [y, m, d] = ymd.split("-");
  return `${d} · ${m} · ${y}`;
}

/** "Sat · 12 Dec" and "11:00 AM" in IST. */
export function eventWhen(iso: string, locale: SiteLocale): { day: string; time: string } {
  const d = new Date(iso);
  return {
    day: `${fmt(locale, { weekday: "short" }, d)} · ${fmt(locale, { day: "numeric" }, d)} ${fmt(locale, { month: "short" }, d)}`,
    time: fmt(locale, { hour: "numeric", minute: "2-digit", hour12: true }, d).toUpperCase(),
  };
}

/** "7 PM onwards" / "7:30 PM onwards": the start time of the main celebration for the scratch card. */
export function onwardsTime(iso: string, locale: SiteLocale, word: string): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const minute = get("minute");
  const time = locale === "en" ? `${get("hour")}${minute === "00" ? "" : ":" + minute} ${get("dayPeriod").toUpperCase()}` : fmt(locale, { hour: "numeric", minute: "2-digit", hour12: true }, d).toUpperCase();
  return `${time} ${word}`;
}

/** The moment the countdown runs to: the wedding ceremony if there is one, else midnight on the wedding date. */
export function weddingMoment(data: Pick<WeddingData, "events" | "date">): string | null {
  const ceremony = data.events.find((e) => e.kind === "ceremony" && e.startsAt)?.startsAt;
  if (ceremony) return ceremony;
  return data.date ? `${data.date}T00:00:00+05:30` : null;
}

export function initial(name: string): string {
  return (Array.from(name.trim())[0] ?? "").toUpperCase();
}
