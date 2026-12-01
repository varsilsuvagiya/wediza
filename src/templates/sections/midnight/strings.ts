import type { SiteLocale } from "../../engine/types";

/** Labels owned by Midnight Royale (kept here so the template stays self-contained). */
const strings = {
  en: {
    enter: "Enter", skip: "Skip", honour: "The honour of your presence", underStars: "Under a sky of stars",
    royalInvite: "request the pleasure of your company as they begin their life together",
    twoStars: "Two stars, one sky", written: "Written in the stars", phases: "Until the full moon",
    orbit: "The celestial evening", starChart: "Where the stars align", blessings: "With the blessings of",
    moments: "Moonlit moments", finalLine: "Join us beneath the moon", untilThen: "Until we meet under the stars",
    open: "Open photo", close: "Close", prev: "Previous photo", next: "Next photo", of: "Photo {n} of {total}",
  },
  gu: {
    enter: "પ્રવેશ કરો", skip: "છોડો", honour: "આપની ઉપસ્થિતિ અમારું સૌભાગ્ય", underStars: "તારાઓથી ભરેલા આકાશ નીચે",
    royalInvite: "નવજીવનના શુભારંભે આપને સહર્ષ આમંત્રિત કરે છે",
    twoStars: "બે તારા, એક આકાશ", written: "તારાઓમાં લખાયેલી વાર્તા", phases: "પૂર્ણિમા સુધી",
    orbit: "તારાભરી સાંજના પ્રસંગો", starChart: "જ્યાં તારાઓ મળે છે", blessings: "આશીર્વાદ સાથે",
    moments: "ચાંદનીની પળો", finalLine: "ચાંદની નીચે અમારી સાથે પધારો", untilThen: "તારાઓ નીચે મળીએ ત્યાં સુધી",
    open: "ફોટો ખોલો", close: "બંધ કરો", prev: "પાછલો ફોટો", next: "આગલો ફોટો", of: "ફોટો {n} / {total}",
  },
  hi: {
    enter: "प्रवेश करें", skip: "छोड़ें", honour: "आपकी उपस्थिति हमारा सौभाग्य", underStars: "तारों भरे आसमान के नीचे",
    royalInvite: "नवजीवन के शुभारंभ पर आपको सहर्ष आमंत्रित करते हैं",
    twoStars: "दो तारे, एक आसमान", written: "तारों में लिखी कहानी", phases: "पूर्णिमा तक",
    orbit: "तारों भरी शाम के समारोह", starChart: "जहाँ तारे मिलते हैं", blessings: "आशीर्वाद सहित",
    moments: "चाँदनी के पल", finalLine: "चाँदनी तले हमारे साथ पधारें", untilThen: "तारों तले मिलने तक",
    open: "फ़ोटो खोलें", close: "बंद करें", prev: "पिछली फ़ोटो", next: "अगली फ़ोटो", of: "फ़ोटो {n} / {total}",
  },
} satisfies Record<SiteLocale, Record<string, string>>;

export type MidnightStrings = (typeof strings)["en"];
export const midnightStrings = (l: SiteLocale): MidnightStrings => strings[l] ?? strings.en;
