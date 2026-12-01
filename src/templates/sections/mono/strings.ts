import type { SiteLocale } from "../../engine/types";

type MonoStrings = {
  storyOfTwo: string;
  watch: string;
  reel: string;
  worlds: string;
  between: string;
  frame: string;
  countdown: string;
  leader: string;
  programme: string;
  chapter: string;
  setting: string;
  filmGallery: string;
  familyInvite: string;
  finalChapter: string;
  fin: string;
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
  prev: string;
  next: string;
};

/** Labels only Monochrome Love uses (the shared SiteStrings cover everything else). */
export const monoStrings: Record<SiteLocale, MonoStrings> = {
  en: {
    storyOfTwo: "A Story of Two",
    watch: "Watch our story",
    reel: "Reel 01",
    worlds: "Two Different Worlds",
    between: "The Story Between Frames",
    frame: "Frame",
    countdown: "The Countdown",
    leader: "Until the first frame",
    programme: "The Wedding Programme",
    chapter: "Chapter",
    setting: "The Setting",
    filmGallery: "The Film Gallery",
    familyInvite: "Family Invitation",
    finalChapter: "The Final Chapter",
    fin: "Fin",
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
    prev: "Previous frame",
    next: "Next frame",
  },
  gu: {
    storyOfTwo: "બે જણની વાર્તા",
    watch: "અમારી વાર્તા જુઓ",
    reel: "રીલ ૦૧",
    worlds: "બે અલગ દુનિયા",
    between: "ફ્રેમ વચ્ચેની વાર્તા",
    frame: "ફ્રેમ",
    countdown: "કાઉન્ટડાઉન",
    leader: "પહેલી ફ્રેમ સુધી",
    programme: "લગ્નનો કાર્યક્રમ",
    chapter: "પ્રકરણ",
    setting: "સ્થળ",
    filmGallery: "ફિલ્મ ગેલેરી",
    familyInvite: "પરિવારનું નિમંત્રણ",
    finalChapter: "અંતિમ પ્રકરણ",
    fin: "સમાપ્ત",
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
    prev: "પાછલી ફ્રેમ",
    next: "આગલી ફ્રેમ",
  },
  hi: {
    storyOfTwo: "दो की कहानी",
    watch: "हमारी कहानी देखें",
    reel: "रील ०१",
    worlds: "दो अलग दुनिया",
    between: "फ़्रेमों के बीच की कहानी",
    frame: "फ़्रेम",
    countdown: "उलटी गिनती",
    leader: "पहले फ़्रेम तक",
    programme: "विवाह कार्यक्रम",
    chapter: "अध्याय",
    setting: "स्थल",
    filmGallery: "फ़िल्म गैलरी",
    familyInvite: "परिवार का निमंत्रण",
    finalChapter: "अंतिम अध्याय",
    fin: "समाप्त",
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
    prev: "पिछला फ़्रेम",
    next: "अगला फ़्रेम",
  },
};

export const initial = (s: string) => Array.from(s.trim())[0] ?? "";
/** "2027-01-23" → "23.01.2027" (edge-code style; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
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
export const roman = (n: number) => ROMAN[n - 1] ?? String(n);
export const two = (n: number) => String(n).padStart(2, "0");
/** Scales big title names down as they get longer. */
export const fit = (name: string) => {
  const n = Array.from(name.trim()).length;
  return n <= 6 ? 1 : n <= 9 ? 0.82 : n <= 13 ? 0.64 : 0.5;
};
