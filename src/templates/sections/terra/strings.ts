import type { SiteLocale } from "../../engine/types";

type TerraStrings = {
  artOf: string;
  together: string;
  discover: string;
  harmony: string;
  chapters: string;
  chapter: string;
  countdown: string;
  untilArch: string;
  celebrations: string;
  place: string;
  moments: string;
  familyInvite: string;
  forever: string;
  bride: string;
  groom: string;
  daughterOf: string;
  sonOf: string;
  date: string;
  time: string;
  venue: string;
  dressCode: string;
  map: string;
  directions: string;
  brideFamily: string;
  groomFamily: string;
};

/** Labels only Terra Modern uses (the shared SiteStrings cover everything else). */
export const terraStrings: Record<SiteLocale, TerraStrings> = {
  en: {
    artOf: "The Art of Togetherness",
    together: "The art of two lives becoming one.",
    discover: "Discover our story",
    harmony: "Two, in Harmony",
    chapters: "Our Story in Chapters",
    chapter: "Chapter",
    countdown: "The Countdown",
    untilArch: "Until we meet beneath the arch",
    celebrations: "The Celebrations",
    place: "The Place",
    moments: "The Collected Moments",
    familyInvite: "The Family Invitation",
    forever: "Together, Forever",
    bride: "The Bride",
    groom: "The Groom",
    daughterOf: "Daughter of",
    sonOf: "Son of",
    date: "Date",
    time: "Time",
    venue: "Venue",
    dressCode: "Dress code",
    map: "Map",
    directions: "Directions",
    brideFamily: "The bride's family",
    groomFamily: "The groom's family",
  },
  gu: {
    artOf: "સાથે હોવાની કળા",
    together: "બે જીવન એક થવાની કળા.",
    discover: "અમારી વાત જુઓ",
    harmony: "બે, એક સૂરમાં",
    chapters: "પ્રકરણોમાં અમારી વાત",
    chapter: "પ્રકરણ",
    countdown: "કાઉન્ટડાઉન",
    untilArch: "કમાન નીચે મળીએ ત્યાં સુધી",
    celebrations: "ઉજવણીઓ",
    place: "સ્થળ",
    moments: "સંગ્રહિત ક્ષણો",
    familyInvite: "પરિવારનું નિમંત્રણ",
    forever: "સાથે, સદાય",
    bride: "કન્યા",
    groom: "વર",
    daughterOf: "સુપુત્રી",
    sonOf: "સુપુત્ર",
    date: "તારીખ",
    time: "સમય",
    venue: "સ્થળ",
    dressCode: "પહેરવેશ",
    map: "નકશો",
    directions: "રસ્તો જુઓ",
    brideFamily: "કન્યા પક્ષ",
    groomFamily: "વર પક્ષ",
  },
  hi: {
    artOf: "साथ होने की कला",
    together: "दो जीवनों के एक होने की कला।",
    discover: "हमारी कहानी देखें",
    harmony: "दो, एक सुर में",
    chapters: "अध्यायों में हमारी कहानी",
    chapter: "अध्याय",
    countdown: "उलटी गिनती",
    untilArch: "मेहराब तले मिलने तक",
    celebrations: "उत्सव",
    place: "स्थल",
    moments: "संजोए पल",
    familyInvite: "परिवार का निमंत्रण",
    forever: "साथ, सदा",
    bride: "वधू",
    groom: "वर",
    daughterOf: "सुपुत्री",
    sonOf: "सुपुत्र",
    date: "तारीख",
    time: "समय",
    venue: "स्थल",
    dressCode: "वेशभूषा",
    map: "नक्शा",
    directions: "रास्ता देखें",
    brideFamily: "वधू पक्ष",
    groomFamily: "वर पक्ष",
  },
};

/** First visible character of a name (for initials). */
export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** "2027-01-23" → "23 · 01 · 2027" (decorative; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]} · ${m[2]} · ${m[1]}` : iso;
};

const ROMAN = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];
/** Chapter numeral: 1 → "I". */
export const roman = (n: number) => ROMAN[n - 1] ?? String(n);

/** Scales large names down as they get longer so they stay inside the layout. */
export const fit = (name: string) => {
  const n = Array.from(name.trim()).length;
  return n <= 6 ? 1 : n <= 9 ? 0.84 : n <= 13 ? 0.66 : 0.52;
};
