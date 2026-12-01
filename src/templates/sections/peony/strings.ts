import type { SiteLocale } from "../../engine/types";

type PeonyStrings = {
  invited: string;
  twoSouls: string;
  chapter: string;
  loveStory: string;
  inBloom: string;
  untilForever: string;
  celebrations: string;
  findUs: string;
  brideFamily: string;
  groomFamily: string;
  dressCode: string;
  time: string;
  venue: string;
  date: string;
  programme: string;
  openMaps: string;
  finalBloom: string;
};

/** Labels only Blush Bloom uses (the shared SiteStrings cover everything else). */
export const peonyStrings: Record<SiteLocale, PeonyStrings> = {
  en: {
    invited: "You are invited to celebrate",
    twoSouls: "Two Souls, One Story",
    chapter: "Chapter",
    loveStory: "Our love story",
    inBloom: "Moments in Bloom",
    untilForever: "Until forever begins",
    celebrations: "The celebrations",
    findUs: "Where we gather",
    brideFamily: "The bride's parents",
    groomFamily: "The groom's parents",
    dressCode: "Dress code",
    time: "Time",
    venue: "Venue",
    date: "Date",
    programme: "Programme",
    openMaps: "Get directions",
    finalBloom: "With all our love",
  },
  gu: {
    invited: "આપને ઉજવણીમાં સ્નેહભર્યું આમંત્રણ છે",
    twoSouls: "બે હૃદય, એક વાર્તા",
    chapter: "પ્રકરણ",
    loveStory: "અમારી પ્રેમકથા",
    inBloom: "ખીલેલી પળો",
    untilForever: "સદાકાળની શરૂઆત સુધી",
    celebrations: "ઉજવણીઓ",
    findUs: "મિલન સ્થળ",
    brideFamily: "કન્યાના માતા-પિતા",
    groomFamily: "વરના માતા-પિતા",
    dressCode: "પહેરવેશ",
    time: "સમય",
    venue: "સ્થળ",
    date: "તારીખ",
    programme: "કાર્યક્રમ",
    openMaps: "રસ્તો જુઓ",
    finalBloom: "સ્નેહ સહ",
  },
  hi: {
    invited: "आप उत्सव में सादर आमंत्रित हैं",
    twoSouls: "दो दिल, एक कहानी",
    chapter: "अध्याय",
    loveStory: "हमारी प्रेम कहानी",
    inBloom: "खिले हुए पल",
    untilForever: "सदा के आरंभ तक",
    celebrations: "समारोह",
    findUs: "मिलन स्थल",
    brideFamily: "वधू के माता-पिता",
    groomFamily: "वर के माता-पिता",
    dressCode: "वेशभूषा",
    time: "समय",
    venue: "स्थल",
    date: "तारीख",
    programme: "कार्यक्रम",
    openMaps: "रास्ता देखें",
    finalBloom: "स्नेह सहित",
  },
};

/** Roman numerals for chapter markers (1–39 is plenty). */
export const roman = (n: number) => {
  const tens = ["", "X", "XX", "XXX"][Math.floor(n / 10)] ?? String(n);
  const ones = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][
    n % 10
  ];
  return n >= 40 ? String(n) : tens + ones;
};

/** First visible character of a name (for initials). */
export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** "2027-01-23" → "23 · 01 · 2027" (decorative; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]} · ${m[2]} · ${m[1]}` : iso;
};
