import type { SiteLocale } from "../../engine/types";

type LavenderStrings = {
  invited: string;
  discover: string;
  ourJourney: string;
  milestone: string;
  stars: string;
  untilForever: string;
  celebration: string;
  estate: string;
  memories: string;
  foreverTonight: string;
  brideFamily: string;
  groomFamily: string;
  dressCode: string;
  time: string;
  venue: string;
  date: string;
  programme: string;
  openMaps: string;
};

/** Labels only Lavender Dreams uses (the shared SiteStrings cover everything else). */
export const lavenderStrings: Record<SiteLocale, LavenderStrings> = {
  en: {
    invited: "Under the lavender moon",
    discover: "Discover",
    ourJourney: "Our Journey",
    milestone: "Chapter",
    stars: "Written in the Stars",
    untilForever: "Until Our Forever",
    celebration: "The Celebration",
    estate: "The Estate",
    memories: "A Thousand Memories",
    foreverTonight: "Forever Begins Tonight",
    brideFamily: "The bride's parents",
    groomFamily: "The groom's parents",
    dressCode: "Dress code",
    time: "Time",
    venue: "Venue",
    date: "Date",
    programme: "Programme",
    openMaps: "Get directions",
  },
  gu: {
    invited: "લવંડરના ચાંદની તળે",
    discover: "આગળ જુઓ",
    ourJourney: "અમારી સફર",
    milestone: "પ્રકરણ",
    stars: "તારાઓમાં લખાયેલું",
    untilForever: "અમારા સદાકાળ સુધી",
    celebration: "ઉજવણી",
    estate: "સ્થળ",
    memories: "હજાર યાદો",
    foreverTonight: "સદાકાળ આજ રાતથી શરૂ",
    brideFamily: "કન્યાના માતા-પિતા",
    groomFamily: "વરના માતા-પિતા",
    dressCode: "પહેરવેશ",
    time: "સમય",
    venue: "સ્થળ",
    date: "તારીખ",
    programme: "કાર્યક્રમ",
    openMaps: "રસ્તો જુઓ",
  },
  hi: {
    invited: "लैवेंडर की चाँदनी तले",
    discover: "आगे देखें",
    ourJourney: "हमारा सफ़र",
    milestone: "अध्याय",
    stars: "सितारों में लिखा",
    untilForever: "हमारे सदा तक",
    celebration: "उत्सव",
    estate: "स्थल",
    memories: "हज़ार यादें",
    foreverTonight: "सदा आज रात से शुरू",
    brideFamily: "वधू के माता-पिता",
    groomFamily: "वर के माता-पिता",
    dressCode: "वेशभूषा",
    time: "समय",
    venue: "स्थल",
    date: "तारीख",
    programme: "कार्यक्रम",
    openMaps: "रास्ता देखें",
  },
};

/** First visible character of a name (for initials). */
export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** "2027-01-23" → "23 · 01 · 2027" (decorative; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]} · ${m[2]} · ${m[1]}` : iso;
};
