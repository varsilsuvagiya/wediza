import type { SiteLocale } from "./types";

/** Fixed labels used by section variants. */
const strings = {
  en: {
    weds: "weds", and: "&", saveTheDate: "Save the date", invite: "You are cordially invited", withFamilies: "Together with their families",
    days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", untilWedding: "Until we say I do", married: "Just married",
    events: "Celebrations", schedule: "The festivities", venue: "Venue", directions: "Get directions", dressCode: "Dress code",
    bride: "The bride", groom: "The groom", daughterOf: "Daughter of", sonOf: "Son of", ourStory: "Our story", welcome: "Welcome",
    gallery: "Moments", family: "With blessings from", rsvp: "Kindly reply", rsvpBy: "Please reply by", contact: "For any help",
    call: "Call", whatsapp: "WhatsApp", share: "Share invitation", music: "Music", madeWith: "Invitation by Wediza",
    rsvpPreview: "RSVP opens when the invitation is published.", name: "Your name", guests: "Guests", attending: "Will you attend?", yes: "Joyfully accept", no: "Regretfully decline", send: "Send reply",
  },
  gu: {
    weds: "સંગ", and: "અને", saveTheDate: "તારીખ યાદ રાખજો", invite: "આપને સહકુટુંબ ભાવભર્યું આમંત્રણ", withFamilies: "પરિવારજનો સાથે",
    days: "દિવસ", hours: "કલાક", minutes: "મિનિટ", seconds: "સેકન્ડ", untilWedding: "શુભ ઘડી સુધી", married: "શુભ લગ્ન સંપન્ન",
    events: "શુભ પ્રસંગો", schedule: "કાર્યક્રમ", venue: "સ્થળ", directions: "રસ્તો જુઓ", dressCode: "પોશાક",
    bride: "કન્યા", groom: "વર", daughterOf: "સુપુત્રી", sonOf: "સુપુત્ર", ourStory: "અમારી વાર્તા", welcome: "સ્વાગત",
    gallery: "યાદગાર પળો", family: "આશીર્વાદ સાથે", rsvp: "આપની હાજરી જણાવો", rsvpBy: "કૃપા કરી જણાવો", contact: "સંપર્ક",
    call: "કૉલ", whatsapp: "WhatsApp", share: "આમંત્રણ મોકલો", music: "સંગીત", madeWith: "આમંત્રણ: Wediza",
    rsvpPreview: "આમંત્રણ પ્રકાશિત થયા પછી RSVP ખુલશે.", name: "આપનું નામ", guests: "મહેમાનો", attending: "આપ પધારશો?", yes: "હા, જરૂર આવીશું", no: "માફ કરશો, નહીં આવી શકીએ", send: "જવાબ મોકલો",
  },
  hi: {
    weds: "संग", and: "और", saveTheDate: "तारीख याद रखें", invite: "आपको सपरिवार सादर आमंत्रण", withFamilies: "परिवारजनों के साथ",
    days: "दिन", hours: "घंटे", minutes: "मिनट", seconds: "सेकंड", untilWedding: "शुभ घड़ी तक", married: "शुभ विवाह संपन्न",
    events: "शुभ समारोह", schedule: "कार्यक्रम", venue: "स्थल", directions: "रास्ता देखें", dressCode: "पहनावा",
    bride: "वधू", groom: "वर", daughterOf: "सुपुत्री", sonOf: "सुपुत्र", ourStory: "हमारी कहानी", welcome: "स्वागत",
    gallery: "यादगार पल", family: "आशीर्वाद सहित", rsvp: "अपनी उपस्थिति बताएँ", rsvpBy: "कृपया बताएँ", contact: "संपर्क",
    call: "कॉल", whatsapp: "WhatsApp", share: "निमंत्रण भेजें", music: "संगीत", madeWith: "निमंत्रण: Wediza",
    rsvpPreview: "निमंत्रण प्रकाशित होने के बाद RSVP खुलेगा।", name: "आपका नाम", guests: "मेहमान", attending: "क्या आप पधारेंगे?", yes: "हाँ, ज़रूर आएँगे", no: "क्षमा करें, नहीं आ पाएँगे", send: "जवाब भेजें",
  },
} satisfies Record<SiteLocale, Record<string, string>>;

export type SiteStrings = (typeof strings)["en"];
export const siteStrings = (l: SiteLocale): SiteStrings => strings[l];
