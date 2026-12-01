import type { SiteLocale } from "../../engine/types";

/** Labels used only by Velvet Maharaja. */
const strings = {
  en: {
    enter: "Enter", skip: "Skip", tapBox: "Tap the box to open", invited: "request the honour of your presence at their wedding",
    royalWelcome: "A royal welcome", heirloom: "Our chronicle", ourFamilies: "Our families", bridesFamily: "The bride's family", groomsFamily: "The groom's family",
    countdownTitle: "The auspicious hour approaches", royalEvents: "Royal celebrations", palace: "The venue", finalLine: "With gratitude and love",
  },
  gu: {
    enter: "પ્રવેશ કરો", skip: "છોડો", tapBox: "ખોલવા માટે પેટી પર ટૅપ કરો", invited: "તેમના લગ્નમાં આપની ઉપસ્થિતિ માટે સાદર આમંત્રણ પાઠવે છે",
    royalWelcome: "શાહી સ્વાગત", heirloom: "અમારી ગાથા", ourFamilies: "અમારા પરિવારો", bridesFamily: "કન્યા પક્ષ", groomsFamily: "વર પક્ષ",
    countdownTitle: "શુભ ઘડી નજીક છે", royalEvents: "શાહી ઉત્સવો", palace: "સ્થળ", finalLine: "આભાર અને સ્નેહ સહ",
  },
  hi: {
    enter: "प्रवेश करें", skip: "छोड़ें", tapBox: "खोलने के लिए डिब्बे पर टैप करें", invited: "अपने विवाह में आपकी गरिमामयी उपस्थिति का अनुरोध करते हैं",
    royalWelcome: "शाही स्वागत", heirloom: "हमारी गाथा", ourFamilies: "हमारे परिवार", bridesFamily: "वधू पक्ष", groomsFamily: "वर पक्ष",
    countdownTitle: "शुभ घड़ी निकट है", royalEvents: "शाही उत्सव", palace: "स्थल", finalLine: "आभार और स्नेह सहित",
  },
} satisfies Record<SiteLocale, Record<string, string>>;

export type VelvetStrings = (typeof strings)["en"];
export const velvetStrings = (l: SiteLocale | undefined): VelvetStrings => strings[l ?? "en"] ?? strings.en;
