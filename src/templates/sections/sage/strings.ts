import type { SiteLocale } from "../../engine/types";

type SageStrings = {
  invitation: string;
  together: string;
  open: string;
  skip: string;
  beginning: string;
  story: string;
  countdown: string;
  until: string;
  celebrations: string;
  gathering: string;
  moments: string;
  blessings: string;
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
  requestPleasure: string;
};

/** Labels only Sage & Silk uses (the shared SiteStrings cover everything else). */
export const sageStrings: Record<SiteLocale, SageStrings> = {
  en: {
    invitation: "Together with their families",
    together: "A beautiful beginning, written together.",
    open: "Open our invitation",
    skip: "Skip",
    beginning: "A Beautiful Beginning",
    story: "Our Story",
    countdown: "The Countdown",
    until: "Until we say yes, forever",
    celebrations: "The Celebrations",
    gathering: "The Gathering Place",
    moments: "Moments We Keep",
    blessings: "With Love & Blessings",
    forever: "A Beautiful Forever",
    bride: "The Bride",
    groom: "The Groom",
    daughterOf: "Daughter of",
    sonOf: "Son of",
    date: "Date",
    time: "Time",
    venue: "Venue",
    dressCode: "Dress code",
    map: "View on map",
    directions: "Get directions",
    brideFamily: "The bride's family",
    groomFamily: "The groom's family",
    requestPleasure: "request the pleasure of your company",
  },
  gu: {
    invitation: "પરિવારજનોના આશીર્વાદ સાથે",
    together: "એક સુંદર શરૂઆત, સાથે મળીને લખેલી.",
    open: "અમારું નિમંત્રણ ખોલો",
    skip: "છોડો",
    beginning: "એક સુંદર શરૂઆત",
    story: "અમારી વાર્તા",
    countdown: "કાઉન્ટડાઉન",
    until: "હંમેશ માટેના વચન સુધી",
    celebrations: "ઉત્સવો",
    gathering: "મિલન સ્થળ",
    moments: "યાદગાર પળો",
    blessings: "પ્રેમ અને આશીર્વાદ સાથે",
    forever: "એક સુંદર સદાકાળ",
    bride: "કન્યા",
    groom: "વર",
    daughterOf: "સુપુત્રી",
    sonOf: "સુપુત્ર",
    date: "તારીખ",
    time: "સમય",
    venue: "સ્થળ",
    dressCode: "પહેરવેશ",
    map: "નકશામાં જુઓ",
    directions: "રસ્તો જુઓ",
    brideFamily: "કન્યા પક્ષ",
    groomFamily: "વર પક્ષ",
    requestPleasure: "આપની ઉપસ્થિતિ પ્રાર્થનીય છે",
  },
  hi: {
    invitation: "परिवारजनों के आशीर्वाद के साथ",
    together: "एक सुंदर शुरुआत, साथ मिलकर लिखी।",
    open: "हमारा निमंत्रण खोलें",
    skip: "छोड़ें",
    beginning: "एक सुंदर शुरुआत",
    story: "हमारी कहानी",
    countdown: "उलटी गिनती",
    until: "सदा के वचन तक",
    celebrations: "उत्सव",
    gathering: "मिलन स्थल",
    moments: "यादगार पल",
    blessings: "प्रेम और आशीर्वाद सहित",
    forever: "एक सुंदर सदा",
    bride: "वधू",
    groom: "वर",
    daughterOf: "सुपुत्री",
    sonOf: "सुपुत्र",
    date: "तारीख",
    time: "समय",
    venue: "स्थल",
    dressCode: "वेशभूषा",
    map: "नक्शे में देखें",
    directions: "रास्ता देखें",
    brideFamily: "वधू पक्ष",
    groomFamily: "वर पक्ष",
    requestPleasure: "आपकी उपस्थिति प्रार्थनीय है",
  },
};

/** First visible character (grapheme-safe enough for Latin, Gujarati and Devanagari initial letters). */
export const initial = (s: string) => {
  const seg =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : null;
  const t = s.trim();
  if (!t) return "";
  return seg ? ([...seg.segment(t)][0]?.segment ?? "") : Array.from(t)[0];
};
/** "2027-02-14" → "14 · 02 · 2027" (pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]} · ${m[2]} · ${m[1]}` : iso;
};
export const two = (n: number) => String(n).padStart(2, "0");
/** Scales display names down as they get longer. */
export const fit = (name: string) => {
  const n = Array.from(name.trim()).length;
  return n <= 7 ? 1 : n <= 10 ? 0.84 : n <= 14 ? 0.68 : 0.52;
};
