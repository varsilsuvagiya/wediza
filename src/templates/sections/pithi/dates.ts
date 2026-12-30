import type { SiteLocale } from "../../engine/types";
import { localDigits } from "../../kankotri/traditional/numerals";

/**
 * Dates written from fixed word lists instead of Intl: the opening is rendered on the server and again in the browser, and the two can carry
 * different versions of the Gujarati and Hindi month names. Times are Indian time, digits are those of the language.
 */
const WORDS: Record<SiteLocale, { days: string[]; daysShort: string[]; months: string[]; monthsShort: string[] }> = {
  en: {
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  gu: {
    days: ["રવિવાર", "સોમવાર", "મંગળવાર", "બુધવાર", "ગુરુવાર", "શુક્રવાર", "શનિવાર"],
    daysShort: ["રવિ", "સોમ", "મંગળ", "બુધ", "ગુરુ", "શુક્ર", "શનિ"],
    months: ["જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઑગસ્ટ", "સપ્ટેમ્બર", "ઑક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"],
    monthsShort: ["જાન્યુ", "ફેબ્રુ", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઑગસ્ટ", "સપ્ટે", "ઑક્ટો", "નવે", "ડિસે"],
  },
  hi: {
    days: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
    daysShort: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    months: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
    monthsShort: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  },
};

/** "6:30 pm" in English, "સાંજે ૬:૩૦ વાગ્યે" and "शाम ६:३० बजे" elsewhere: both languages name the part of the day. */
function clock(h: number, m: number, locale: SiteLocale): string {
  const t = localDigits(`${h % 12 || 12}:${String(m).padStart(2, "0")}`, locale);
  if (locale === "en") return `${t} ${h < 12 ? "am" : "pm"}`;
  const part = h >= 4 && h < 12 ? 0 : h >= 12 && h < 16 ? 1 : h >= 16 && h < 20 ? 2 : 3;
  return locale === "gu" ? `${["સવારે", "બપોરે", "સાંજે", "રાત્રે"][part]} ${t} વાગ્યે` : `${["सुबह", "दोपहर", "शाम", "रात"][part]} ${t} बजे`;
}

export type DateWords = { weekday: string; weekdayShort: string; day: string; month: string; monthShort: string; year: string; time: string; /** "18 December 2026" */ date: string; /** "Friday, 18 December 2026" */ full: string; /** "Fri, 18 Dec" */ short: string };

/** `value` is a day ("2027-12-17", no time) or a moment (ISO, read in Indian time). Null when it cannot be read. */
export function dateWords(value: string | null | undefined, locale: SiteLocale): DateWords | null {
  if (!value) return null;
  const dayOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const ms = new Date(dayOnly ? `${value}T00:00:00Z` : value).getTime();
  if (Number.isNaN(ms)) return null;
  const d = new Date(dayOnly ? ms : ms + 330 * 60_000), w = WORDS[locale] ?? WORDS.en;
  const day = localDigits(String(d.getUTCDate()), locale), month = w.months[d.getUTCMonth()], monthShort = w.monthsShort[d.getUTCMonth()], year = localDigits(String(d.getUTCFullYear()), locale);
  const weekday = w.days[d.getUTCDay()], weekdayShort = w.daysShort[d.getUTCDay()], date = `${day} ${month} ${year}`;
  return { weekday, weekdayShort, day, month, monthShort, year, date, time: dayOnly ? "" : clock(d.getUTCHours(), d.getUTCMinutes(), locale), full: `${weekday}, ${date}`, short: `${weekdayShort}, ${day} ${monthShort}` };
}
