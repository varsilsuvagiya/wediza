import type { SiteLocale } from "../../engine/types";

/** Labels only Ivory Dynasty uses (the shared SiteStrings cover everything else). */
export const ivoryStrings: Record<
  SiteLocale,
  {
    enter: string;
    skip: string;
    viewInvitation: string;
    youAreInvited: string;
    requestPresence: string;
    brideFamily: string;
    groomFamily: string;
    families: string;
    dressCode: string;
    time: string;
    venue: string;
    date: string;
  }
> = {
  en: {
    enter: "Enter",
    skip: "Skip",
    viewInvitation: "View invitation",
    youAreInvited: "You are invited",
    requestPresence: "request the pleasure of your company at their wedding",
    brideFamily: "The bride's family",
    groomFamily: "The groom's family",
    families: "Two families",
    dressCode: "Dress code",
    time: "Time",
    venue: "Venue",
    date: "Date",
  },
  gu: {
    enter: "પ્રવેશ કરો",
    skip: "છોડો",
    viewInvitation: "આમંત્રણ જુઓ",
    youAreInvited: "આપને આમંત્રણ છે",
    requestPresence: "ના શુભ લગ્નમાં આપની હાજરી પ્રાર્થનીય છે",
    brideFamily: "કન્યા પક્ષ",
    groomFamily: "વર પક્ષ",
    families: "બંને પરિવાર",
    dressCode: "પહેરવેશ",
    time: "સમય",
    venue: "સ્થળ",
    date: "તારીખ",
  },
  hi: {
    enter: "प्रवेश करें",
    skip: "छोड़ें",
    viewInvitation: "निमंत्रण देखें",
    youAreInvited: "आप आमंत्रित हैं",
    requestPresence: "के शुभ विवाह में आपकी उपस्थिति प्रार्थनीय है",
    brideFamily: "वधू पक्ष",
    groomFamily: "वर पक्ष",
    families: "दोनों परिवार",
    dressCode: "वेशभूषा",
    time: "समय",
    venue: "स्थल",
    date: "तारीख",
  },
};

/** "2027-01-23" → ["23", "01", "27"]; null when the date is missing or malformed. */
export function dateNumerals(date: string | null | undefined): [string, string, string] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? "");
  return m ? [m[3], m[2], m[1].slice(2)] : null;
}
