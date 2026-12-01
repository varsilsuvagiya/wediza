import type { SiteLocale } from "../../engine/types";

type RoseStrings = {
  enter: string;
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

/** Labels only Rose Garden uses (the shared SiteStrings cover everything else). */
export const roseStrings: Record<SiteLocale, RoseStrings> = {
  en: {
    enter: "Enter",
    skip: "Skip",
    youAreInvited: "You are warmly invited",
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
    enter: "પ્રવેશ કરો",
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
    enter: "प्रवेश करें",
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
