import type { SiteLocale } from "../../engine/types";

type CathedralStrings = {
  and: string;
  request: string;
  promise: string;
  countingDays: string;
  countdownTitle: string;
  celebration: string;
  date: string;
  time: string;
  viewLocation: string;
  addToCalendar: string;
  momentsKicker: string;
  open: string;
  tapSeal: string;
};

/** Labels only Cathedral uses (the shared SiteStrings cover everything else). */
export const cathedralStrings: Record<SiteLocale, CathedralStrings> = {
  en: {
    and: "and",
    request: "Request The Pleasure Of Your Presence At Their Wedding Celebration",
    promise: "A Promise",
    countingDays: "Counting The Days",
    countdownTitle: "The Countdown Begins",
    celebration: "The Celebration",
    date: "Date",
    time: "Time",
    viewLocation: "View Location",
    addToCalendar: "Add To Calendar",
    momentsKicker: "A glimpse into our journey together",
    open: "Open the invitation",
    tapSeal: "Tap the gold seal to open the invitation",
  },
  gu: {
    and: "અને",
    request: "તેમના લગ્ન સમારોહમાં આપની ઉપસ્થિતિની સાદર વિનંતી",
    promise: "એક વચન",
    countingDays: "દિવસોની ગણતરી",
    countdownTitle: "ગણતરી શરૂ થઈ",
    celebration: "ઉજવણી",
    date: "તારીખ",
    time: "સમય",
    viewLocation: "સ્થળ જુઓ",
    addToCalendar: "કૅલેન્ડરમાં ઉમેરો",
    momentsKicker: "અમારી સફરની એક ઝલક",
    open: "આમંત્રણ ખોલો",
    tapSeal: "આમંત્રણ ખોલવા સોનેરી મહોર પર ટૅપ કરો",
  },
  hi: {
    and: "और",
    request: "उनके विवाह समारोह में आपकी उपस्थिति का सादर अनुरोध",
    promise: "एक वादा",
    countingDays: "दिनों की गिनती",
    countdownTitle: "गिनती शुरू हो गई",
    celebration: "उत्सव",
    date: "तारीख़",
    time: "समय",
    viewLocation: "स्थान देखें",
    addToCalendar: "कैलेंडर में जोड़ें",
    momentsKicker: "हमारे सफ़र की एक झलक",
    open: "निमंत्रण खोलें",
    tapSeal: "निमंत्रण खोलने के लिए सुनहरी मुहर पर टैप करें",
  },
};

/** First visible letter of a name (grapheme-safe enough for Latin, Gujarati and Devanagari initials). */
export const initial = (s: string) => {
  const t = s.trim();
  if (!t) return "";
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(t)][0]?.segment ?? "";
  }
  return Array.from(t)[0] ?? "";
};

/** "2027-01-23" → "Saturday" (calendar date, no timezone shift). */
export function weekdayOf(date: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(`${locale}-IN`, { weekday: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
