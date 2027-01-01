import type { SiteLocale } from "../../engine/types";

/** Fixed wording, equally glad for a son and a daughter. Everything about the family comes from the project. */
const en = {
  boy: "It’s a Boy!",
  girl: "It’s a Girl!",
  arrived: "Our little one is here",
  greeting: "Hello, world",
  storyBegins: "A new story begins",
  born: "Born on",
  time: "Time",
  weight: "Weight",
  length: "Length",
  parents: "Proud parents",
  grandparents: "Grandparents",
  celebration: "Come and meet our baby",
  when: "When",
  where: "Where",
  onwards: (time: string) => `${time} onwards`,
  contact: "Contact",
  call: "Call",
  directions: "Directions",
  card: "Birth announcement",
  photo: "Our baby",
};
export type BirthcardStrings = typeof en;

const gu: BirthcardStrings = {
  boy: "દીકરાનું આગમન",
  girl: "દીકરીનું આગમન",
  arrived: "અમારા ઘરે ખુશી આવી છે",
  greeting: "નમસ્તે, દુનિયા",
  storyBegins: "એક નવી વાર્તાની શરૂઆત",
  born: "જન્મ તારીખ",
  time: "સમય",
  weight: "વજન",
  length: "લંબાઈ",
  parents: "માતા-પિતા",
  grandparents: "દાદા-દાદી, નાના-નાની",
  celebration: "બાળકને આશીર્વાદ આપવા પધારશો",
  when: "ક્યારે",
  where: "ક્યાં",
  onwards: (time) => `${time} થી`,
  contact: "સંપર્ક",
  call: "ફોન",
  directions: "રસ્તો જુઓ",
  card: "જન્મની ખુશખબર",
  photo: "અમારું બાળક",
};

const hi: BirthcardStrings = {
  boy: "बेटे का आगमन",
  girl: "बेटी का आगमन",
  arrived: "हमारे घर खुशियाँ आई हैं",
  greeting: "नमस्ते, दुनिया",
  storyBegins: "एक नई कहानी की शुरुआत",
  born: "जन्म तिथि",
  time: "समय",
  weight: "वज़न",
  length: "लंबाई",
  parents: "माता-पिता",
  grandparents: "दादा-दादी, नाना-नानी",
  celebration: "शिशु को आशीर्वाद देने पधारें",
  when: "कब",
  where: "कहाँ",
  onwards: (time) => `${time} से`,
  contact: "संपर्क",
  call: "फ़ोन",
  directions: "रास्ता देखें",
  card: "जन्म की खुशखबरी",
  photo: "हमारा शिशु",
};

export const birthcardStrings: Record<SiteLocale, BirthcardStrings> = { en, gu, hi };
