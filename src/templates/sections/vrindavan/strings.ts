import type { SiteLocale } from "../../engine/types";

type VrindavanStrings = {
  invitedTo: string;
  wedding: (couple: string) => string;
  tapEnvelope: string;
  open: string;
  eventsTitle: string;
  at: string;
  sharingJoy: string;
  venueKicker: string;
  whereWeCelebrate: string;
  withLove: string;
  with: string;
  daughterOf: string;
  sonOf: string;
  scratch: string;
};

/** Labels only Vrindavan uses (the shared SiteStrings cover everything else). */
export const vrindavanStrings: Record<SiteLocale, VrindavanStrings> = {
  en: {
    invitedTo: "You're invited to",
    wedding: (c) => `${c}'s Wedding`,
    tapEnvelope: "Tap the envelope to open your invitation",
    open: "Open invitation",
    eventsTitle: "Events Schedule",
    at: "at",
    sharingJoy: "Sharing the Joy",
    venueKicker: "Venue",
    whereWeCelebrate: "Where We Celebrate",
    withLove: "With love",
    with: "with",
    daughterOf: "Daughter of",
    sonOf: "Son of",
    scratch: "✦  Scratch to reveal  ✦",
  },
  gu: {
    invitedTo: "આપને આમંત્રણ છે",
    wedding: (c) => `${c}ના શુભ લગ્નમાં`,
    tapEnvelope: "આમંત્રણ ખોલવા પરબીડિયા પર ટૅપ કરો",
    open: "આમંત્રણ ખોલો",
    eventsTitle: "શુભ પ્રસંગો",
    at: "સ્થળ",
    sharingJoy: "આનંદના સહભાગી",
    venueKicker: "સ્થળ",
    whereWeCelebrate: "જ્યાં ઉજવણી થશે",
    withLove: "સ્નેહ સહ",
    with: "સંગ",
    daughterOf: "સુપુત્રી",
    sonOf: "સુપુત્ર",
    scratch: "✦  ઘસીને જુઓ  ✦",
  },
  hi: {
    invitedTo: "आप आमंत्रित हैं",
    wedding: (c) => `${c} के शुभ विवाह में`,
    tapEnvelope: "निमंत्रण खोलने के लिए लिफ़ाफ़े पर टैप करें",
    open: "निमंत्रण खोलें",
    eventsTitle: "शुभ कार्यक्रम",
    at: "स्थल",
    sharingJoy: "खुशियों के सहभागी",
    venueKicker: "स्थल",
    whereWeCelebrate: "जहाँ उत्सव होगा",
    withLove: "स्नेह सहित",
    with: "संग",
    daughterOf: "सुपुत्री",
    sonOf: "सुपुत्र",
    scratch: "✦  घिसकर देखें  ✦",
  },
};

export const initial = (s: string) => {
  const t = s.trim();
  if (!t) return "";
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(t)][0]?.segment ?? "";
  }
  return Array.from(t)[0] ?? "";
};

/** Which painted card an event gets. */
export type CardArt = "arrival" | "raas" | "haldi" | "fera";
export function eventArt(kind: string): CardArt {
  if (kind === "haldi") return "haldi";
  if (kind === "garba" || kind === "sangeet") return "raas";
  if (kind === "ceremony" || kind === "reception") return "fera";
  return "arrival";
}

/** Day, weekday and "Month, Year" of an ISO time in IST; English days get an ordinal ("12th"). */
export function dayParts(iso: string, locale: SiteLocale) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: "Asia/Kolkata" }).format(d);
  const day = Number(new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" }).format(d));
  const suffix = locale !== "en" ? "" : day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return { weekday: f({ weekday: "long" }), day: f({ day: "numeric" }), suffix, monthYear: `${f({ month: "long" })}, ${f({ year: "numeric" })}`, time: f({ hour: "numeric", minute: "2-digit" }) };
}
