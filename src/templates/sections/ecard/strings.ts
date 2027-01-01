import type { SiteLocale } from "../../engine/types";

/** Fixed engagement wording. Everything about the couple comes from the project. */
const en = {
  ceremony: "Ring Ceremony",
  engagement: "Engagement",
  inviteLine: "invite you to the",
  togetherInvite: "With the blessings of our families, we invite you to the",
  saveTheDate: "Save the date",
  onwards: (time: string) => `${time} onwards`,
  venue: "Venue",
  rsvp: "RSVP",
  directions: "Directions",
  turn: "Turn the card",
  open: "Open the card",
  youAreInvited: "You are invited",
  gettingEngaged: "are getting engaged",
  card: "Engagement invitation",
};
export type EcardStrings = typeof en;

const gu: EcardStrings = {
  ceremony: "સગાઈ વિધિ",
  engagement: "સગાઈ",
  inviteLine: "આપને ભાવભર્યું આમંત્રણ પાઠવે છે",
  togetherInvite: "પરિવારના આશીર્વાદ સાથે આપને ભાવભર્યું આમંત્રણ",
  saveTheDate: "તારીખ યાદ રાખજો",
  onwards: (time) => `${time} થી`,
  venue: "સ્થળ",
  rsvp: "સંપર્ક",
  directions: "રસ્તો જુઓ",
  turn: "કાર્ડ ફેરવો",
  open: "કાર્ડ ખોલો",
  youAreInvited: "આપને આમંત્રણ છે",
  gettingEngaged: "સગાઈના બંધનમાં જોડાય છે",
  card: "સગાઈનું આમંત્રણ",
};

const hi: EcardStrings = {
  ceremony: "सगाई समारोह",
  engagement: "सगाई",
  inviteLine: "आपको सादर आमंत्रित करते हैं",
  togetherInvite: "परिवार के आशीर्वाद के साथ आपको सादर आमंत्रण",
  saveTheDate: "तारीख याद रखें",
  onwards: (time) => `${time} से`,
  venue: "स्थान",
  rsvp: "संपर्क",
  directions: "रास्ता देखें",
  turn: "कार्ड पलटें",
  open: "कार्ड खोलें",
  youAreInvited: "आप आमंत्रित हैं",
  gettingEngaged: "सगाई के बंधन में बँध रहे हैं",
  card: "सगाई का निमंत्रण",
};

export const ecardStrings: Record<SiteLocale, EcardStrings> = { en, gu, hi };
