import type { L10n } from "@/templates/engine/types";

/**
 * Ritual explainers the studio can add to a site with one click (then edit).
 * Original, respectful one-line descriptions; families vary, so every text stays editable.
 */
export const ritualPresets: Record<string, { title: L10n; native: string; text: L10n }> = {
  ganesh_sthapana: {
    title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" },
    native: "गणेश स्थापना",
    text: {
      en: "The celebrations begin by inviting Shri Ganesh into the home, so that every ritual that follows is free of obstacles.",
      gu: "ઘરમાં શ્રી ગણેશની સ્થાપનાથી ઉજવણી શરૂ થાય છે, જેથી આગળની દરેક વિધિ નિર્વિઘ્ને પૂર્ણ થાય.",
      hi: "घर में श्री गणेश की स्थापना से उत्सव शुरू होता है, ताकि आगे की हर रस्म निर्विघ्न पूरी हो।",
    },
  },
  mameru: {
    title: { en: "Mameru", gu: "મામેરું", hi: "मामेरु" },
    native: "મામેરું",
    text: {
      en: "The bride's maternal uncle arrives with gifts, sarees and jewellery: his blessing for her new life.",
      gu: "કન્યાના મામા ભેટ, સાડી અને ઘરેણાં લઈને આવે છે: નવા જીવન માટે તેમના આશીર્વાદ.",
      hi: "वधू के मामा उपहार, साड़ियाँ और गहने लेकर आते हैं: नए जीवन के लिए उनका आशीर्वाद।",
    },
  },
  pithi: {
    title: { en: "Pithi / Haldi", gu: "પીઠી", hi: "हल्दी" },
    native: "पीठी",
    text: {
      en: "Turmeric paste is applied by the family for a glow and good fortune, with a lot of laughter and a little mess.",
      gu: "પરિવારજનો હળદરની પીઠી લગાવે છે: તેજ અને સૌભાગ્ય માટે, હાસ્ય સાથે.",
      hi: "परिवारजन हल्दी लगाते हैं: निखार और सौभाग्य के लिए, ढेर सारी हँसी के साथ।",
    },
  },
  jaan: {
    title: { en: "Jaan / Baraat", gu: "જાન", hi: "बारात" },
    native: "જાન",
    text: {
      en: "The groom's family arrives in procession with music and dancing, and is welcomed by the bride's family.",
      gu: "વરપક્ષ ઢોલ-નગારાં સાથે જાન લઈને આવે છે અને કન્યાપક્ષ તેમનું સ્વાગત કરે છે.",
      hi: "वर पक्ष गाजे-बाजे के साथ बारात लेकर आता है और वधू पक्ष उनका स्वागत करता है।",
    },
  },
  hasta_melap: {
    title: { en: "Hasta Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" },
    native: "હસ્તમેળાપ",
    text: {
      en: "The couple's hands are joined, symbolising the union of two lives and two families.",
      gu: "વર-કન્યાના હાથ મેળવવામાં આવે છે: બે જીવન અને બે પરિવારોના મિલનનું પ્રતીક.",
      hi: "वर-वधू के हाथ मिलाए जाते हैं: दो जीवन और दो परिवारों के मिलन का प्रतीक।",
    },
  },
  kanyadaan: {
    title: { en: "Kanyadaan", gu: "કન્યાદાન", hi: "कन्यादान" },
    native: "कन्यादान",
    text: {
      en: "The bride's parents place her hand in the groom's, entrusting their daughter with love and blessings.",
      gu: "કન્યાના માતા-પિતા સ્નેહ અને આશીર્વાદ સાથે દીકરીનો હાથ વરના હાથમાં સોંપે છે.",
      hi: "वधू के माता-पिता स्नेह और आशीर्वाद के साथ बेटी का हाथ वर के हाथ में सौंपते हैं।",
    },
  },
  mangal_phera: {
    title: { en: "Mangal Pheras", gu: "મંગળ ફેરા", hi: "मंगल फेरे" },
    native: "मंगल फेरे",
    text: {
      en: "The couple walk around the sacred fire, each round a promise of duty, prosperity, love and spiritual growth.",
      gu: "વર-કન્યા અગ્નિની પ્રદક્ષિણા કરે છે: ધર્મ, અર્થ, કામ અને મોક્ષના વચન સાથે.",
      hi: "वर-वधू अग्नि की परिक्रमा करते हैं: धर्म, अर्थ, काम और मोक्ष के वचन के साथ।",
    },
  },
  saptapadi: {
    title: { en: "Saptapadi", gu: "સપ્તપદી", hi: "सप्तपदी" },
    native: "सप्तपदी",
    text: {
      en: "Seven steps taken together, with seven vows for a life of companionship.",
      gu: "સાથે સાત પગલાં, સાથ ભરેલા જીવન માટે સાત વચન.",
      hi: "साथ सात कदम, साथ भरे जीवन के लिए सात वचन।",
    },
  },
  antarpat: {
    title: { en: "Antarpat", gu: "અંતરપાટ", hi: "अंतरपाट" },
    native: "अंतरपाट",
    text: {
      en: "A cloth held between the couple is lowered at the auspicious moment, and they see each other as the verses end.",
      gu: "વર-કન્યા વચ્ચે રાખેલું વસ્ત્ર શુભ ઘડીએ હટાવાય છે અને બંને એકબીજાને જુએ છે.",
      hi: "वर-वधू के बीच रखा वस्त्र शुभ घड़ी में हटाया जाता है और दोनों एक-दूसरे को देखते हैं।",
    },
  },
  mangalashtak: {
    title: { en: "Mangalashtak", gu: "મંગલાષ્ટક", hi: "मंगलाष्टक" },
    native: "मंगलाष्टक",
    text: {
      en: "Eight auspicious verses are sung, and guests shower akshata (blessed rice) on the couple after each.",
      gu: "આઠ શુભ શ્લોક ગવાય છે અને દરેક પછી મહેમાનો અક્ષત વરસાવે છે.",
      hi: "आठ मंगल श्लोक गाए जाते हैं और हर श्लोक के बाद मेहमान अक्षत बरसाते हैं।",
    },
  },
  sindoor: {
    title: { en: "Sindoor & Mangalsutra", gu: "સિંદૂર અને મંગળસૂત્ર", hi: "सिंदूर और मंगलसूत्र" },
    native: "सिंदूर",
    text: {
      en: "The groom adorns the bride with sindoor and the mangalsutra, marking the start of married life.",
      gu: "વર કન્યાને સિંદૂર અને મંગળસૂત્ર પહેરાવે છે: લગ્નજીવનની શરૂઆત.",
      hi: "वर वधू को सिंदूर और मंगलसूत्र पहनाता है: वैवाहिक जीवन की शुरुआत।",
    },
  },
  vidaai: {
    title: { en: "Vidaai", gu: "વિદાય", hi: "विदाई" },
    native: "विदाई",
    text: {
      en: "A tender farewell as the bride leaves her parents' home, carrying their love into her new one.",
      gu: "કન્યા માતા-પિતાનું ઘર છોડી નવા ઘરે જાય છે: સ્નેહભરી વિદાય.",
      hi: "वधू माता-पिता का घर छोड़ नए घर जाती है: स्नेह भरी विदाई।",
    },
  },
};
