import type { SiteLocale } from "../../engine/types";

type OrchidStrings = {
  openInvitation: string;
  skip: string;
  youAreInvited: string;
  togetherWith: string;
  brideFamily: string;
  groomFamily: string;
  dressCode: string;
  time: string;
  venue: string;
  date: string;
  programme: string;
  openMaps: string;
};

/** Labels only Orchid Elegance uses (the shared SiteStrings cover everything else). */
export const orchidStrings: Record<SiteLocale, OrchidStrings> = {
  en: {
    openInvitation: "Open Invitation",
    skip: "Skip",
    youAreInvited: "You are warmly invited to the wedding of",
    togetherWith: "Together with their families",
    brideFamily: "The bride's parents",
    groomFamily: "The groom's parents",
    dressCode: "Dress code",
    time: "Time",
    venue: "Venue",
    date: "Date",
    programme: "Programme",
    openMaps: "Open in Maps",
  },
  gu: {
    openInvitation: "આમંત્રણ ખોલો",
    skip: "છોડો",
    youAreInvited: "આપને સ્નેહભર્યું આમંત્રણ છે",
    togetherWith: "પરિવારજનો સાથે",
    brideFamily: "કન્યાના માતા-પિતા",
    groomFamily: "વરના માતા-પિતા",
    dressCode: "પહેરવેશ",
    time: "સમય",
    venue: "સ્થળ",
    date: "તારીખ",
    programme: "કાર્યક્રમ",
    openMaps: "નકશામાં ખોલો",
  },
  hi: {
    openInvitation: "निमंत्रण खोलें",
    skip: "छोड़ें",
    youAreInvited: "आप सादर आमंत्रित हैं",
    togetherWith: "परिवारजनों के साथ",
    brideFamily: "वधू के माता-पिता",
    groomFamily: "वर के माता-पिता",
    dressCode: "वेशभूषा",
    time: "समय",
    venue: "स्थल",
    date: "तारीख",
    programme: "कार्यक्रम",
    openMaps: "नक्शे में खोलें",
  },
};

/** First visible character of a name (for initials). */
export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** "2027-01-23" → "23 . 01 . 2027" (decorative; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]} . ${m[2]} . ${m[1]}` : iso;
};
