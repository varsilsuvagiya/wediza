import type { SiteLocale } from "../../engine/types";

type BellissimoStrings = {
  weddingOf: string;
  joyfulInvite: string;
  markCalendar: string;
  scratchLabel: string;
  meetUs: string;
  detailsKicker: string;
  schedule: string;
  theVenue: string;
  openMaps: string;
  journey: string;
  journeyTitle: string;
  finalTitle: string;
  finalLine: string;
  open: string;
  tapSeal: string;
};

/** Labels only Bellissimo uses (the shared SiteStrings cover everything else). */
export const bellissimoStrings: Record<SiteLocale, BellissimoStrings> = {
  en: {
    weddingOf: "The Wedding Invitation Of",
    joyfulInvite: "With joyful hearts, we cordially invite you to celebrate the marriage of",
    markCalendar: "Mark Your Calendar",
    scratchLabel: "Scratch with love to reveal details",
    meetUs: "Meet us at “I do.”",
    detailsKicker: "Details & Directions",
    schedule: "The Schedule",
    theVenue: "The Venue",
    openMaps: "Open in Google Maps",
    journey: "Our Journey",
    journeyTitle: "Our Love Story",
    finalTitle: "From “Will You?” to “I Do.”",
    finalLine: "Now, with our beloved families beside us, we invite you to stand with us as we exchange our vows and begin our new journey as one.",
    open: "Open the invitation",
    tapSeal: "Tap the seal to open",
  },
  gu: {
    weddingOf: "શુભ લગ્નનું આમંત્રણ",
    joyfulInvite: "આનંદભર્યા હૃદયે, અમે આપને આ લગ્નની ઉજવણીમાં સહર્ષ આમંત્રિત કરીએ છીએ",
    markCalendar: "તારીખ નોંધી રાખો",
    scratchLabel: "વિગતો જોવા પ્રેમથી ઘસો",
    meetUs: "“હા” કહેવાની ઘડીએ મળીએ",
    detailsKicker: "વિગતો અને માર્ગદર્શન",
    schedule: "કાર્યક્રમ",
    theVenue: "સ્થળ",
    openMaps: "ગૂગલ મેપ્સમાં ખોલો",
    journey: "અમારી સફર",
    journeyTitle: "અમારી પ્રેમકહાની",
    finalTitle: "“શું તું?” થી “હા, કબૂલ” સુધી",
    finalLine: "હવે, અમારા પ્રિય પરિવારજનોની સાથે, અમે આપને અમારા વચનો અને એક સાથે નવી સફરની શરૂઆતના સાક્ષી બનવા આમંત્રિત કરીએ છીએ.",
    open: "આમંત્રણ ખોલો",
    tapSeal: "ખોલવા માટે મહોર પર ટૅપ કરો",
  },
  hi: {
    weddingOf: "शुभ विवाह का निमंत्रण",
    joyfulInvite: "प्रफुल्लित हृदय से हम आपको इस विवाह के उत्सव में सादर आमंत्रित करते हैं",
    markCalendar: "तारीख़ नोट कर लें",
    scratchLabel: "विवरण देखने के लिए प्यार से घिसें",
    meetUs: "“हाँ” कहने की घड़ी में मिलें",
    detailsKicker: "विवरण और रास्ता",
    schedule: "कार्यक्रम",
    theVenue: "स्थल",
    openMaps: "गूगल मैप्स में खोलें",
    journey: "हमारा सफ़र",
    journeyTitle: "हमारी प्रेम कहानी",
    finalTitle: "“क्या तुम?” से “हाँ, क़बूल” तक",
    finalLine: "अब, अपने प्रियजनों के साथ, हम आपको हमारे वचनों और एक साथ नए सफ़र की शुरुआत के साक्षी बनने के लिए आमंत्रित करते हैं।",
    open: "निमंत्रण खोलें",
    tapSeal: "खोलने के लिए मुहर पर टैप करें",
  },
};

/** "2027-01-23" → "Saturday, 23 January 2027" (calendar date, no timezone shift). */
export function weekdayDate(date: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(`${locale}-IN`, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
