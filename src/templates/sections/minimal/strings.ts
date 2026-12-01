import type { SiteLocale } from "../../engine/types";

type MinimalStrings = {
  edition: string;
  special: string;
  vol: string;
  couple: string;
  story: string;
  countdown: string;
  programme: string;
  location: string;
  gallery: string;
  invitation: string;
  finalPage: string;
  bride: string;
  groom: string;
  daughterOf: string;
  sonOf: string;
  untilWedding: string;
  date: string;
  time: string;
  venue: string;
  dressCode: string;
  map: string;
  directions: string;
  brideFamily: string;
  groomFamily: string;
  newChapter: string;
  explore: string;
  fin: string;
  storyTitle: string;
  scheduleTitle: string;
};

/** Labels only The Minimal Edit uses (the shared SiteStrings cover everything else). */
export const minimalStrings: Record<SiteLocale, MinimalStrings> = {
  en: {
    edition: "The Wedding Edition",
    special: "Special Celebration",
    vol: "Vol. 01",
    couple: "The Couple",
    story: "The Story",
    countdown: "The Countdown",
    programme: "The Programme",
    location: "The Location",
    gallery: "The Gallery",
    invitation: "The Invitation",
    finalPage: "The Final Page",
    bride: "The Bride",
    groom: "The Groom",
    daughterOf: "Daughter of",
    sonOf: "Son of",
    untilWedding: "Until the wedding",
    date: "Date",
    time: "Time",
    venue: "Venue",
    dressCode: "Dress code",
    map: "Map",
    directions: "Directions",
    brideFamily: "The bride's family",
    groomFamily: "The groom's family",
    newChapter: "A new chapter begins.",
    explore: "Explore the invitation",
    fin: "Fin.",
    storyTitle: "A study in love",
    scheduleTitle: "Order of celebrations",
  },
  gu: {
    edition: "લગ્ન વિશેષાંક",
    special: "વિશેષ ઉજવણી",
    vol: "અંક ૦૧",
    couple: "વર-કન્યા",
    story: "અમારી વાત",
    countdown: "કાઉન્ટડાઉન",
    programme: "કાર્યક્રમ",
    location: "સ્થળ",
    gallery: "ગેલેરી",
    invitation: "નિમંત્રણ",
    finalPage: "અંતિમ પાનું",
    bride: "કન્યા",
    groom: "વર",
    daughterOf: "સુપુત્રી",
    sonOf: "સુપુત્ર",
    untilWedding: "લગ્ન સુધી",
    date: "તારીખ",
    time: "સમય",
    venue: "સ્થળ",
    dressCode: "પહેરવેશ",
    map: "નકશો",
    directions: "રસ્તો જુઓ",
    brideFamily: "કન્યા પક્ષ",
    groomFamily: "વર પક્ષ",
    newChapter: "એક નવું પ્રકરણ શરૂ થાય છે.",
    explore: "નિમંત્રણ જુઓ",
    fin: "સમાપ્ત",
    storyTitle: "પ્રેમનો અભ્યાસ",
    scheduleTitle: "ઉજવણીનો ક્રમ",
  },
  hi: {
    edition: "विवाह विशेषांक",
    special: "विशेष उत्सव",
    vol: "अंक ०१",
    couple: "वर-वधू",
    story: "हमारी कहानी",
    countdown: "उलटी गिनती",
    programme: "कार्यक्रम",
    location: "स्थल",
    gallery: "गैलरी",
    invitation: "निमंत्रण",
    finalPage: "अंतिम पृष्ठ",
    bride: "वधू",
    groom: "वर",
    daughterOf: "सुपुत्री",
    sonOf: "सुपुत्र",
    untilWedding: "विवाह तक",
    date: "तारीख",
    time: "समय",
    venue: "स्थल",
    dressCode: "वेशभूषा",
    map: "नक्शा",
    directions: "रास्ता देखें",
    brideFamily: "वधू पक्ष",
    groomFamily: "वर पक्ष",
    newChapter: "एक नया अध्याय शुरू होता है।",
    explore: "निमंत्रण देखें",
    fin: "समाप्त",
    storyTitle: "प्रेम का अध्ययन",
    scheduleTitle: "उत्सवों का क्रम",
  },
};

/** First visible character of a name (for initials). */
export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** "2027-01-23" → "23.01.2027" (decorative; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
};

/** Two-digit editorial number: 1 → "01". */
export const num = (n: number) => String(n).padStart(2, "0");

/** Scales oversized names down as they get longer so they stay on the page. */
export const fit = (name: string) => {
  const n = Array.from(name.trim()).length;
  return n <= 6 ? 1 : n <= 9 ? 0.82 : n <= 13 ? 0.64 : 0.5;
};
