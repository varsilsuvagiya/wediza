import type { SiteLocale } from "../../engine/types";

/** Fixed wording. It never hints at the baby's sex; everything about the family comes from the project. */
const en = {
  ceremony: "Baby Shower",
  welcomeCeremony: "Baby Welcome Party",
  welcomeBaby: "Welcome, little one",
  joinUs: "Please join us for the",
  littleOne: "A little one is on the way",
  motherToBe: "Honouring the mother-to-be",
  parentsToBe: "Honouring the parents-to-be",
  newParents: "With love from the new parents",
  awaiting: "We look forward to your blessings",
  youAreInvited: "You are invited",
  saveTheDate: "Save the date",
  onwards: (time: string) => `${time} onwards`,
  venue: "Venue",
  hosts: "With love from",
  rsvp: "RSVP",
  directions: "Directions",
  card: "Baby shower invitation",
};
export type BabycardStrings = typeof en;

const gu: BabycardStrings = {
  ceremony: "શ્રીમંત",
  welcomeCeremony: "બાળકના આગમનની ઉજવણી",
  welcomeBaby: "સ્વાગત છે, નાનકડા મહેમાન",
  joinUs: "આપને ભાવભર્યું આમંત્રણ",
  littleOne: "નાનકડા મહેમાન આવી રહ્યા છે",
  motherToBe: "ભાવિ માતા",
  parentsToBe: "ભાવિ માતા-પિતા",
  newParents: "માતા-પિતા",
  awaiting: "આપના આશીર્વાદની રાહ જોઈશું",
  youAreInvited: "આપને આમંત્રણ છે",
  saveTheDate: "તારીખ યાદ રાખજો",
  onwards: (time) => `${time} થી`,
  venue: "સ્થળ",
  hosts: "નિમંત્રક",
  rsvp: "સંપર્ક",
  directions: "રસ્તો જુઓ",
  card: "શ્રીમંતનું આમંત્રણ",
};

const hi: BabycardStrings = {
  ceremony: "गोद भराई",
  welcomeCeremony: "शिशु स्वागत समारोह",
  welcomeBaby: "स्वागत है, नन्हे मेहमान",
  joinUs: "आपको सादर आमंत्रण",
  littleOne: "नन्हा मेहमान आने वाला है",
  motherToBe: "होने वाली माँ",
  parentsToBe: "होने वाले माता-पिता",
  newParents: "माता-पिता",
  awaiting: "आपके आशीर्वाद की प्रतीक्षा रहेगी",
  youAreInvited: "आप आमंत्रित हैं",
  saveTheDate: "तारीख याद रखें",
  onwards: (time) => `${time} से`,
  venue: "स्थान",
  hosts: "निवेदक",
  rsvp: "संपर्क",
  directions: "रास्ता देखें",
  card: "गोद भराई का निमंत्रण",
};

export const babycardStrings: Record<SiteLocale, BabycardStrings> = { en, gu, hi };
