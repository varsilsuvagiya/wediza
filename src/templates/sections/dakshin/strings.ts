import type { SiteLocale, WeddingEventData } from "../../engine/types";

type DakshinStrings = {
  youreInvited: string;
  tapEnvelope: string;
  open: string;
  invocation: string;
  requestHonor: string;
  sonOf: string;
  daughterOf: string;
  scratch: string;
  eventsTitle: string;
  celebrateWithUs: string;
  joinMorning: string;
  joinAfternoon: string;
  joinEvening: string;
  joinSacred: string;
  wardrobe: string;
  awaiting: string;
  whereWeCelebrate: string;
  joinVenue: string;
  foreverBegins: string;
  withLove: string;
};

/** Labels only Dakshin uses (the shared SiteStrings cover everything else). */
export const dakshinStrings: Record<SiteLocale, DakshinStrings> = {
  en: {
    youreInvited: "You're Invited",
    tapEnvelope: "Tap the envelope to open our invitation",
    open: "Open invitation",
    invocation: "|| Om Shree Ganeshaya Namah ||",
    requestHonor: "We request the honor of your gracious presence on the auspicious occasion of the wedding celebration of",
    sonOf: "S/o",
    daughterOf: "D/o",
    scratch: "✦  Scratch to reveal  ✦",
    eventsTitle: "Events Schedule",
    celebrateWithUs: "Celebrate with us",
    joinMorning: "Please join us for a morning",
    joinAfternoon: "Please join us for an afternoon",
    joinEvening: "Please join us for an evening",
    joinSacred: "Please join us for a sacred celebration",
    wardrobe: "Wardrobe Guide",
    awaiting: "Awaiting Your Noble Presence",
    whereWeCelebrate: "Where we celebrate",
    joinVenue: "Join us at the venue:",
    foreverBegins: "Where our forever begins.",
    withLove: "With love",
  },
  gu: {
    youreInvited: "આપને આમંત્રણ છે",
    tapEnvelope: "આમંત્રણ ખોલવા પરબીડિયા પર ટૅપ કરો",
    open: "આમંત્રણ ખોલો",
    invocation: "॥ ૐ શ્રી ગણેશાય નમઃ ॥",
    requestHonor: "અમારા પરિવારના શુભ લગ્ન પ્રસંગે આપની શુભ ઉપસ્થિતિની સાદર વિનંતી કરીએ છીએ",
    sonOf: "સુપુત્ર",
    daughterOf: "સુપુત્રી",
    scratch: "✦  ઘસીને જુઓ  ✦",
    eventsTitle: "કાર્યક્રમની રૂપરેખા",
    celebrateWithUs: "અમારી સાથે ઉજવણી કરો",
    joinMorning: "સવારે અમારી સાથે જોડાઓ",
    joinAfternoon: "બપોરે અમારી સાથે જોડાઓ",
    joinEvening: "સાંજે અમારી સાથે જોડાઓ",
    joinSacred: "પવિત્ર પ્રસંગે અમારી સાથે જોડાઓ",
    wardrobe: "પોશાક માર્ગદર્શિકા",
    awaiting: "આપની પધરામણીની પ્રતીક્ષા",
    whereWeCelebrate: "જ્યાં ઉજવણી થશે",
    joinVenue: "અમારી સાથે અહીં જોડાઓ:",
    foreverBegins: "જ્યાંથી અમારો સાથ શરૂ થાય છે.",
    withLove: "સ્નેહ સહ",
  },
  hi: {
    youreInvited: "आप आमंत्रित हैं",
    tapEnvelope: "निमंत्रण खोलने के लिए लिफ़ाफ़े पर टैप करें",
    open: "निमंत्रण खोलें",
    invocation: "॥ ॐ श्री गणेशाय नमः ॥",
    requestHonor: "हमारे परिवार के शुभ विवाह के मंगल अवसर पर आपकी गरिमामयी उपस्थिति का सादर अनुरोध है",
    sonOf: "सुपुत्र",
    daughterOf: "सुपुत्री",
    scratch: "✦  घिसकर देखें  ✦",
    eventsTitle: "कार्यक्रम सूची",
    celebrateWithUs: "हमारे साथ उत्सव मनाएँ",
    joinMorning: "सुबह हमारे साथ शामिल हों",
    joinAfternoon: "दोपहर में हमारे साथ शामिल हों",
    joinEvening: "शाम को हमारे साथ शामिल हों",
    joinSacred: "पावन उत्सव में हमारे साथ शामिल हों",
    wardrobe: "पहनावा मार्गदर्शिका",
    awaiting: "आपके पधारने की प्रतीक्षा",
    whereWeCelebrate: "जहाँ उत्सव होगा",
    joinVenue: "इस स्थल पर हमारे साथ जुड़ें:",
    foreverBegins: "जहाँ से हमारा हमेशा का साथ शुरू होता है।",
    withLove: "स्नेह सहित",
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

/** Which illustrated card an event gets. Unknown kinds take turns so a long list still varies. */
export type EventArt = "haldi" | "mehndi" | "sangeet" | "wedding";
const arts: EventArt[] = ["haldi", "mehndi", "sangeet", "wedding"];
export function eventArt(kind: string, index: number): EventArt {
  switch (kind) {
    case "haldi":
      return "haldi";
    case "mehndi":
      return "mehndi";
    case "garba":
    case "sangeet":
      return "sangeet";
    case "ceremony":
    case "reception":
      return "wedding";
    default:
      return arts[index % arts.length];
  }
}

/** "Please join us for a morning / afternoon / evening", or a sacred celebration for the ceremony. Times are IST. */
export function joinLine(e: Pick<WeddingEventData, "kind" | "startsAt">, s: DakshinStrings): string {
  if (e.kind === "ceremony") return s.joinSacred;
  if (!e.startsAt) return s.joinEvening;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date(e.startsAt)));
  if (hour < 12) return s.joinMorning;
  if (hour < 17) return s.joinAfternoon;
  return s.joinEvening;
}

/** Deterministic 0–1 sequence, so server-rendered decorations are the same on every render. */
export function seeded(i: number, salt = 0): number {
  const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}
