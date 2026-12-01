import type { SiteLocale } from "./types";

/** Fixed labels used by section variants. */
const strings = {
  en: {
    enterMahal: "Continue", skipIntro: "Skip", ourWedding: "The wedding of", invitedTo: "invite you to celebrate", gardenEvents: "In the royal garden", seeAllPhotos: "View photo",
    tapUnfold: "Tap to unfold", twoThreads: "Two threads, one weave", threadsTitle: "Threads of celebration", whereThreadsMeet: "Where the threads meet", proverbMeaning: "The pattern set in a Patola may tear, but it never fades. May our bond be the same.", openPhoto: "Open photo", closePhoto: "Close", prevPhoto: "Previous photo", nextPhoto: "Next photo", photoOf: "Photo {n} of {total}",
    menu: "Menu", closeMenu: "Close menu", scrollDown: "Scroll down", tapInvite: "Tap the invite to open it", youAreInvited: "You are invited", theInvitation: "The invitation", scratch: "Scratch here", scratchHint: "Scratch the card to reveal the day", untilKnot: "until we tie the knot", milestones: "Our story", joinUs: "Join us in celebration", programme: "The programme", where: "Where", coloursWeLove: "Colours we love", ritualsTitle: "Rituals of our wedding", ritualsLede: "A few sacred moments, so you can follow every one.", dressTitle: "What to wear", travelTitle: "Getting here", travelLede: "Everything we know to make your journey easy.", warmRegards: "With warm regards", momentsTitle: "Moments we hold dear",
    turnHint: "Swipe or use the arrows to turn the page", tapSeal: "Tap the seal to open", thankYou: "Thank you", thankYouLine: "for being part of our new beginning", awaiting: "We await your presence", prevPage: "Previous page", nextPage: "Next page", pageOf: "Page", withLove: "With love,",
    openInvitation: "Open invitation",
   phone: "Phone (optional)", message: "A note for the couple (optional)", whichEvents: "Which celebrations?", rsvpThanks: "Thank you! Your reply has been sent.", rsvpError: "Couldn't send. Please try again.", rsvpClosed: "RSVP is closed.", tooMany: "Too many attempts. Please try later.", protectedTitle: "This invitation is private", protectedBody: "Please enter the password shared with you.", password: "Password", unlock: "Open invitation", wrongPassword: "That password isn't right.", unavailableTitle: "This invitation is no longer available", unavailableBody: "The link may have expired or been taken down.", playMusic: "Play music", pauseMusic: "Pause music", copied: "Link copied", language: "Language",
    weds: "weds", and: "&", saveTheDate: "Save the date", invite: "You are cordially invited", withFamilies: "Together with their families",
    days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", untilWedding: "Until we say I do", married: "Just married",
    events: "Celebrations", schedule: "The festivities", venue: "Venue", directions: "Get directions", dressCode: "Dress code",
    bride: "The bride", groom: "The groom", daughterOf: "Daughter of", sonOf: "Son of", ourStory: "Our story", welcome: "Welcome",
    gallery: "Moments", family: "With blessings from", rsvp: "Kindly reply", rsvpBy: "Please reply by", contact: "For any help",
    call: "Call", whatsapp: "WhatsApp", share: "Share invitation", music: "Music", madeWith: "Invitation by Wediza",
    rsvpPreview: "RSVP opens when the invitation is published.", name: "Your name", guests: "Guests", attending: "Will you attend?", yes: "Joyfully accept", no: "Regretfully decline", send: "Send reply",
  },
  gu: {
    enterMahal: "આગળ વધો", skipIntro: "છોડો", ourWedding: "શુભ લગ્ન", invitedTo: "ઉજવણીમાં આપને આમંત્રણ", gardenEvents: "શાહી બાગમાં", seeAllPhotos: "ફોટો જુઓ",
    tapUnfold: "ખોલવા માટે ટૅપ કરો", twoThreads: "બે તાર, એક વણાટ", threadsTitle: "ઉત્સવના તાર", whereThreadsMeet: "જ્યાં તાર મળે છે", proverbMeaning: "પટોળાની ભાત જેમ કદી ઝાંખી પડતી નથી, તેમ અમારો સાથ સદા અકબંધ રહે.", openPhoto: "ફોટો ખોલો", closePhoto: "બંધ કરો", prevPhoto: "પાછલો ફોટો", nextPhoto: "આગળનો ફોટો", photoOf: "ફોટો {n} / {total}",
    menu: "મેનુ", closeMenu: "મેનુ બંધ કરો", scrollDown: "નીચે સ્ક્રોલ કરો", tapInvite: "ખોલવા માટે આમંત્રણ પર ટૅપ કરો", youAreInvited: "આપને આમંત્રણ છે", theInvitation: "આમંત્રણ", scratch: "અહીં ઘસો", scratchHint: "તારીખ જોવા કાર્ડ ઘસો", untilKnot: "શુભ ઘડી સુધી", milestones: "અમારી વાર્તા", joinUs: "ઉજવણીમાં જોડાઓ", programme: "કાર્યક્રમ", where: "સ્થળ", coloursWeLove: "અમને ગમતા રંગ", ritualsTitle: "અમારા લગ્નની વિધિઓ", ritualsLede: "થોડી પવિત્ર પળો, જેથી આપ દરેક વિધિ સમજી શકો.", dressTitle: "શું પહેરવું", travelTitle: "અહીં કેવી રીતે પહોંચવું", travelLede: "આપની મુસાફરી સરળ બને તે માટેની બધી માહિતી.", warmRegards: "સ્નેહ સહ", momentsTitle: "યાદગાર પળો",
    turnHint: "પાનું ફેરવવા સ્વાઇપ કરો અથવા તીર દબાવો", tapSeal: "ખોલવા માટે મહોર પર ટૅપ કરો", thankYou: "આભાર", thankYouLine: "અમારી નવી શરૂઆતનો ભાગ બનવા બદલ", awaiting: "આપની પધરામણીની પ્રતીક્ષા", prevPage: "પાછલું પાનું", nextPage: "આગળનું પાનું", pageOf: "પાનું", withLove: "સ્નેહ સહ,",
    openInvitation: "આમંત્રણ ખોલો",
   phone: "ફોન (વૈકલ્પિક)", message: "યુગલ માટે સંદેશ (વૈકલ્પિક)", whichEvents: "કયા પ્રસંગોમાં?", rsvpThanks: "આભાર! આપનો જવાબ મોકલાઈ ગયો.", rsvpError: "મોકલી શકાયું નહીં. ફરી પ્રયાસ કરો.", rsvpClosed: "RSVP બંધ છે.", tooMany: "ઘણા પ્રયાસ થયા. થોડી વાર પછી પ્રયાસ કરો.", protectedTitle: "આ આમંત્રણ ખાનગી છે", protectedBody: "આપને આપેલો પાસવર્ડ લખો.", password: "પાસવર્ડ", unlock: "આમંત્રણ ખોલો", wrongPassword: "પાસવર્ડ ખોટો છે.", unavailableTitle: "આ આમંત્રણ હવે ઉપલબ્ધ નથી", unavailableBody: "લિંકની મુદત પૂરી થઈ હોય અથવા દૂર કરાઈ હોય.", playMusic: "સંગીત વગાડો", pauseMusic: "સંગીત રોકો", copied: "લિંક કૉપી થઈ", language: "ભાષા",
    weds: "સંગ", and: "અને", saveTheDate: "તારીખ યાદ રાખજો", invite: "આપને સહકુટુંબ ભાવભર્યું આમંત્રણ", withFamilies: "પરિવારજનો સાથે",
    days: "દિવસ", hours: "કલાક", minutes: "મિનિટ", seconds: "સેકન્ડ", untilWedding: "શુભ ઘડી સુધી", married: "શુભ લગ્ન સંપન્ન",
    events: "શુભ પ્રસંગો", schedule: "કાર્યક્રમ", venue: "સ્થળ", directions: "રસ્તો જુઓ", dressCode: "પોશાક",
    bride: "કન્યા", groom: "વર", daughterOf: "સુપુત્રી", sonOf: "સુપુત્ર", ourStory: "અમારી વાર્તા", welcome: "સ્વાગત",
    gallery: "યાદગાર પળો", family: "આશીર્વાદ સાથે", rsvp: "આપની હાજરી જણાવો", rsvpBy: "કૃપા કરી જણાવો", contact: "સંપર્ક",
    call: "કૉલ", whatsapp: "WhatsApp", share: "આમંત્રણ મોકલો", music: "સંગીત", madeWith: "આમંત્રણ: Wediza",
    rsvpPreview: "આમંત્રણ પ્રકાશિત થયા પછી RSVP ખુલશે.", name: "આપનું નામ", guests: "મહેમાનો", attending: "આપ પધારશો?", yes: "હા, જરૂર આવીશું", no: "માફ કરશો, નહીં આવી શકીએ", send: "જવાબ મોકલો",
  },
  hi: {
    enterMahal: "आगे बढ़ें", skipIntro: "छोड़ें", ourWedding: "शुभ विवाह", invitedTo: "उत्सव में आपको आमंत्रण", gardenEvents: "शाही बाग़ में", seeAllPhotos: "फ़ोटो देखें",
    tapUnfold: "खोलने के लिए टैप करें", twoThreads: "दो धागे, एक बुनावट", threadsTitle: "उत्सव के धागे", whereThreadsMeet: "जहाँ धागे मिलते हैं", proverbMeaning: "पटोले की भात फट भले जाए, पर कभी फीकी नहीं पड़ती। वैसा ही अटूट रहे हमारा साथ।", openPhoto: "फ़ोटो खोलें", closePhoto: "बंद करें", prevPhoto: "पिछली फ़ोटो", nextPhoto: "अगली फ़ोटो", photoOf: "फ़ोटो {n} / {total}",
    menu: "मेनू", closeMenu: "मेनू बंद करें", scrollDown: "नीचे स्क्रॉल करें", tapInvite: "खोलने के लिए निमंत्रण पर टैप करें", youAreInvited: "आप आमंत्रित हैं", theInvitation: "निमंत्रण", scratch: "यहाँ घिसें", scratchHint: "तारीख देखने के लिए कार्ड घिसें", untilKnot: "शुभ घड़ी तक", milestones: "हमारी कहानी", joinUs: "उत्सव में शामिल हों", programme: "कार्यक्रम", where: "स्थल", coloursWeLove: "हमारे पसंदीदा रंग", ritualsTitle: "हमारे विवाह की रस्में", ritualsLede: "कुछ पवित्र पल, ताकि आप हर रस्म समझ सकें।", dressTitle: "क्या पहनें", travelTitle: "यहाँ कैसे पहुँचें", travelLede: "आपकी यात्रा आसान बनाने के लिए सारी जानकारी।", warmRegards: "सादर", momentsTitle: "यादगार पल",
    turnHint: "पन्ना पलटने के लिए स्वाइप करें या तीर दबाएँ", tapSeal: "खोलने के लिए मुहर पर टैप करें", thankYou: "धन्यवाद", thankYouLine: "हमारी नई शुरुआत का हिस्सा बनने के लिए", awaiting: "आपकी प्रतीक्षा में", prevPage: "पिछला पन्ना", nextPage: "अगला पन्ना", pageOf: "पन्ना", withLove: "स्नेह सहित,",
    openInvitation: "निमंत्रण खोलें",
   phone: "फ़ोन (वैकल्पिक)", message: "जोड़े के लिए संदेश (वैकल्पिक)", whichEvents: "किन समारोहों में?", rsvpThanks: "धन्यवाद! आपका जवाब भेज दिया गया।", rsvpError: "भेजा नहीं जा सका। फिर से प्रयास करें।", rsvpClosed: "RSVP बंद है।", tooMany: "बहुत सारे प्रयास। थोड़ी देर बाद प्रयास करें।", protectedTitle: "यह निमंत्रण निजी है", protectedBody: "कृपया आपको दिया गया पासवर्ड लिखें।", password: "पासवर्ड", unlock: "निमंत्रण खोलें", wrongPassword: "पासवर्ड सही नहीं है।", unavailableTitle: "यह निमंत्रण अब उपलब्ध नहीं है", unavailableBody: "लिंक की अवधि समाप्त हो गई या हटा दिया गया।", playMusic: "संगीत चलाएँ", pauseMusic: "संगीत रोकें", copied: "लिंक कॉपी हो गया", language: "भाषा",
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
