import type { SiteLocale } from "../../engine/types";

/** Fixed wording. Everything about the business comes from the project. */
const en = {
  ceremony: "Grand Opening",
  youAreInvited: "You are invited",
  joinUs: "Join us as we open our doors",
  nowOpen: "Opening our doors",
  when: "When",
  where: "Where",
  onwards: (time: string) => `${time} onwards`,
  chiefGuest: "Chief guest",
  inauguratedBy: "Inauguration",
  hosts: "With warm regards",
  offer: "Opening offer",
  welcome: "Your presence will mean a lot to us",
  contact: "Contact",
  call: "Call",
  directions: "Directions",
  website: "Website",
  card: "Grand opening invitation",
};
export type BizcardStrings = typeof en;

const gu: BizcardStrings = {
  ceremony: "શુભ ઉદ્ઘાટન",
  youAreInvited: "આપને આમંત્રણ છે",
  joinUs: "અમારા શુભ આરંભે પધારશો",
  nowOpen: "નવી શરૂઆત",
  when: "ક્યારે",
  where: "ક્યાં",
  onwards: (time) => `${time} થી`,
  chiefGuest: "મુખ્ય મહેમાન",
  inauguratedBy: "ઉદ્ઘાટન",
  hosts: "નિમંત્રક",
  offer: "શુભારંભ ઓફર",
  welcome: "આપની હાજરી અમારો આનંદ વધારશે",
  contact: "સંપર્ક",
  call: "ફોન",
  directions: "રસ્તો જુઓ",
  website: "વેબસાઇટ",
  card: "શુભ ઉદ્ઘાટનનું આમંત્રણ",
};

const hi: BizcardStrings = {
  ceremony: "शुभ उद्घाटन",
  youAreInvited: "आप आमंत्रित हैं",
  joinUs: "हमारे शुभ आरंभ में पधारें",
  nowOpen: "नई शुरुआत",
  when: "कब",
  where: "कहाँ",
  onwards: (time) => `${time} से`,
  chiefGuest: "मुख्य अतिथि",
  inauguratedBy: "उद्घाटन",
  hosts: "निवेदक",
  offer: "शुभारंभ ऑफ़र",
  welcome: "आपकी उपस्थिति हमारी खुशी बढ़ाएगी",
  contact: "संपर्क",
  call: "फ़ोन",
  directions: "रास्ता देखें",
  website: "वेबसाइट",
  card: "शुभ उद्घाटन का निमंत्रण",
};

export const bizcardStrings: Record<SiteLocale, BizcardStrings> = { en, gu, hi };
