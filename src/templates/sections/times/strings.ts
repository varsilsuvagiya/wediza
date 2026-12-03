import type { SiteLocale } from "../../engine/types";

export { eventsCount, initial } from "../dsi/format";

/**
 * Words of The Shaadi Times. Placeholders: {groom} {bride} {city} {date} {dm} {n} {name} (and {GROOM} {BRIDE} {CITY} {NAME} in capitals).
 * The newspaper content that is not the couple's own (market watch, interview, horoscope ...) is written here, so a site that
 * sets none of `data.press` still reads like the original design. Gujarati and Hindi are machine-written: needs a native review.
 */
export type TimesCopy = {
  masthead: string;
  volume: string;
  edition: string;
  price: string;
  motto: string;
  weatherLine: string;
  tickerLabel: string;
  // opening
  gateExtra: string;
  gateHeadline: string;
  gateSub: string;
  gateButton: string;
  gateSkip: string;
  // front page
  leadHeadline: string;
  leadDeck: string;
  leadByline: string;
  leadCaption: string;
  leadPull: string;
  leadIntro: string;
  leadClosing: string;
  // side columns
  marketTitle: string;
  marketRows: { label: string; value: string; direction: "up" | "down" }[];
  chartLabel: string;
  chartCaption: string;
  weatherTitle: string;
  weatherHeadline: string;
  weatherText: string;
  countdownTitle: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  scratchHint: string;
  scratchReveal: string;
  scratchAria: string;
  onwards: string;
  interviewTitle: string;
  qPrefix: string;
  interview: { q: string; a: string }[];
  // features
  storyKicker: string;
  storyTitle: string;
  storyTitleEm: string;
  galleryKicker: string;
  galleryTitle: string;
  galleryTitleEm: string;
  galleryHint: string;
  photo: string;
  closeViewer: string;
  prevPhoto: string;
  nextPhoto: string;
  classifiedsTitle: string;
  directions: string;
  calendar: string;
  calendarReady: string;
  // fun
  puzzleTitle: string;
  puzzleClues: [string, string, string];
  puzzleSolved: string;
  check: string;
  notQuite: string;
  unscramble: string;
  horoscopeTitle: string;
  horoscope: { sign: string; text: string }[];
  funAd: { title: string; text: string };
  // letters
  lettersTitle: string;
  lettersDeadline: string;
  stamp: string;
  nameLabel: string;
  yes: string;
  no: string;
  guests: string;
  justMe: string;
  phone: string;
  letter: string;
  letterPlaceholder: string;
  send: string;
  preview: string;
  publishedTitle: string;
  published: { text: string; by: string }[];
  breakingYes: string;
  breakingNo: string;
  defaultYes: string;
  defaultNo: string;
  letterToast: string;
  back: string;
  // dock
  quickActions: string;
  dockRsvp: string;
  dockEvents: string;
  dockMusic: string;
  playMusic: string;
  share: string;
  linkCopied: string;
  audioUnsupported: string;
  ticker: string[];
};

export const timesCopy: Record<SiteLocale, TimesCopy> = {
  en: {
    masthead: "The Shaadi Times",
    volume: "Vol. I · No. 1",
    edition: "{city} Edition",
    price: "Price: Your Presence",
    motto: "“All the love that's fit to print”",
    weatherLine: "Weather: 100% chance of dancing",
    tickerLabel: "News ticker",
    gateExtra: "EXTRA! EXTRA!",
    gateHeadline: "{groom} & {bride} to wed!",
    gateSub: "Families “not surprised at all”",
    gateButton: "READ ALL ABOUT IT →",
    gateSkip: "Skip",
    leadHeadline: "It's official: {groom} & {bride} to tie the knot",
    leadDeck: "Couple announces wedding; both families “not surprised at all”",
    leadByline: "By our Special Correspondent · {city}",
    leadCaption: "The venue, photographed moments before the aunties arrived. (File photo)",
    leadPull: "“We met by chance. We stayed by choice.”",
    leadIntro: "{CITY} — In a development that shocked absolutely no one, {groom} and {bride} have confirmed they will marry on {date}.",
    leadClosing: "Celebrations will run across {city}. Readers are advised to consult the Classifieds on this page for timings, venues and dress codes, and to clear their calendars accordingly.",
    marketTitle: "Market Watch",
    marketRows: [
      { label: "Love Index", value: "100%", direction: "up" },
      { label: "Mothers' Patience", value: "12%", direction: "down" },
      { label: "Gulab Jamun Futures", value: "340%", direction: "up" },
      { label: "Groom's Sleep", value: "64%", direction: "down" },
    ],
    chartLabel: "WEDDING DAY →",
    chartCaption: "Chart: {groom}'s nervousness index",
    weatherTitle: "Weather",
    weatherHeadline: "{dm} · Clear skies",
    weatherText: "Heavy showers of confetti expected after the ceremony. Light drizzle of happy tears throughout.",
    countdownTitle: "Days to press",
    days: "Days",
    hours: "Hrs",
    minutes: "Min",
    seconds: "Sec",
    scratchHint: "Scratch the gold leaf",
    scratchReveal: "Can't scratch? Show me the date",
    scratchAria: "Scratch to reveal the wedding date",
    onwards: "onwards",
    interviewTitle: "Exclusive Interview",
    qPrefix: "Q. ",
    interview: [
      { q: "Who said “I love you” first?", a: "{groom}: Me. {bride}: Technically, the waiter." },
      { q: "Biggest fight?", a: "Both: Whether biryani needs aloo. (It doesn't. — Ed.)" },
      { q: "Message for the guests?", a: "Come hungry. Leave happier." },
    ],
    storyKicker: "Special feature",
    storyTitle: "A love story",
    storyTitleEm: "in {n} headlines",
    galleryKicker: "Photo feature",
    galleryTitle: "Caught",
    galleryTitleEm: "on camera",
    galleryHint: "Tap a photo to see it bigger",
    photo: "Photo",
    closeViewer: "Close",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
    classifiedsTitle: "Classifieds — Events & Public Notices",
    directions: "Directions",
    calendar: "+ Calendar",
    calendarReady: "Calendar file ready",
    puzzleTitle: "Puzzle Corner · Word Jumble",
    puzzleClues: ["Where the celebrations are", "The groom", "The bride"],
    puzzleSolved: "Puzzle champion! Show this at the wedding for an extra rasmalai.",
    check: "Check",
    notQuite: "Not quite — try again",
    unscramble: "Unscramble {word}",
    horoscopeTitle: "Horoscope",
    horoscope: [
      { sign: "Aries", text: "A dance floor is in your future. Resistance is futile." },
      { sign: "Taurus", text: "Second helpings are written in your stars. And thirds." },
      { sign: "Gemini", text: "You will be asked “when is your wedding?” Prepare an answer." },
      { sign: "Cancer", text: "Tears at the vidaai. Carry a hanky, or two." },
      { sign: "Leo", text: "The spotlight finds you at the Sangeet. Own it." },
      { sign: "Virgo", text: "You will notice the napkins don't match. Let it go." },
    ],
    funAd: { title: "Lost: One heart", text: "Last seen in {city}. Found by: {bride}. Reward: a lifetime of chai." },
    lettersTitle: "Letters to the Editor · RSVP",
    lettersDeadline: "Letters accepted until {date}",
    stamp: "STOP THE PRESS!",
    nameLabel: "Your name",
    yes: "Count me in",
    no: "Regretfully no",
    guests: "Guests",
    justMe: "Just me",
    phone: "Phone (optional)",
    letter: "Your letter (optional)",
    letterPlaceholder: "Dear Editor, …",
    send: "SEND TO PRESS",
    preview: "Preview — once the invitation is published, every letter arrives in the couple's dashboard.",
    publishedTitle: "Published letters",
    published: [
      { text: "Dear Editor, I have been ready for this wedding since the engagement. My outfit has been ready even longer.", by: "Mausi, {city}" },
      { text: "Please ensure the DJ plays at least one song from the 90s. My knees and I are ready.", by: "Chacha ji" },
    ],
    breakingYes: "BREAKING: {NAME} CONFIRMS ATTENDANCE",
    breakingNo: "BREAKING: {NAME} SENDS BLESSINGS FROM AFAR",
    defaultYes: "Dear Editor, I'll be there. Save me a seat near the dessert counter.",
    defaultNo: "Dear Editor, I can't make it, but my blessings will.",
    letterToast: "Your letter is in the next edition",
    back: "Printed & published with love",
    quickActions: "Quick actions",
    dockRsvp: "RSVP",
    dockEvents: "Events",
    dockMusic: "Music",
    playMusic: "Play music",
    share: "Share",
    linkCopied: "Link copied",
    audioUnsupported: "Audio not supported",
    ticker: [
      "BREAKING: {GROOM} & {BRIDE} TO WED",
      "SENSEX OF LOVE HITS ALL-TIME HIGH",
      "CHAI PRICES STABLE",
      "DJ BOOKED, PLAYLIST UNDER NEGOTIATION",
      "BARAAT ROUTE ANNOUNCED — TRAFFIC POLICE ALERTED",
      "NANI APPROVES MENU (FINALLY)",
    ],
  },
  gu: {
    masthead: "The Shaadi Times",
    volume: "વર્ષ I · અંક 1",
    edition: "{city} આવૃત્તિ",
    price: "કિંમત: આપની હાજરી",
    motto: "“છાપવા લાયક બધો પ્રેમ”",
    weatherLine: "હવામાન: નાચવાની 100% શક્યતા",
    tickerLabel: "સમાચાર પટ્ટી",
    gateExtra: "ખાસ ખબર! ખાસ ખબર!",
    gateHeadline: "{groom} અને {bride} પરણશે!",
    gateSub: "બંને પરિવારો: “જરાય નવાઈ નથી”",
    gateButton: "આખી ખબર વાંચો →",
    gateSkip: "છોડો",
    leadHeadline: "જાહેર: {groom} અને {bride} લગ્નગ્રંથિથી જોડાશે",
    leadDeck: "યુગલે લગ્નની જાહેરાત કરી; બંને પરિવારો: “જરાય નવાઈ નથી”",
    leadByline: "અમારા ખાસ સંવાદદાતા દ્વારા · {city}",
    leadCaption: "આંટીઓ આવે તે પહેલાંની ક્ષણોમાં ખેંચાયેલો સ્થળનો ફોટો. (ફાઇલ ફોટો)",
    leadPull: "“અમે સંજોગે મળ્યાં. પસંદગીથી સાથે રહ્યાં.”",
    leadIntro: "{CITY} — કોઈને જરાય આશ્ચર્ય ન થાય તેવી ઘટનામાં, {groom} અને {bride} એ {date} ના રોજ લગ્ન કરશે તેની પુષ્ટિ કરી છે.",
    leadClosing: "{city}માં ઉજવણી ચાલશે. વાચકોને સલાહ છે કે સમય, સ્થળ અને પોશાક માટે આ પાનાંના ક્લાસિફાઇડ જુએ અને તે મુજબ કૅલેન્ડર ખાલી રાખે.",
    marketTitle: "બજાર ભાવ",
    marketRows: [
      { label: "પ્રેમ સૂચકાંક", value: "100%", direction: "up" },
      { label: "માતાઓની ધીરજ", value: "12%", direction: "down" },
      { label: "ગુલાબજાંબુ વાયદો", value: "340%", direction: "up" },
      { label: "વરરાજાની ઊંઘ", value: "64%", direction: "down" },
    ],
    chartLabel: "લગ્નનો દિવસ →",
    chartCaption: "ચાર્ટ: {groom}ની ઘબરાહટનો સૂચકાંક",
    weatherTitle: "હવામાન",
    weatherHeadline: "{dm} · સ્વચ્છ આકાશ",
    weatherText: "સમારંભ પછી કોન્ફેટીના ભારે ઝાપટાંની શક્યતા. આખા સમય દરમિયાન ખુશીનાં આંસુની હળવી ઝરમર.",
    countdownTitle: "છાપવા સુધીના દિવસ",
    days: "દિવસ",
    hours: "કલાક",
    minutes: "મિનિટ",
    seconds: "સેકન્ડ",
    scratchHint: "સોનેરી વરખ ઘસો",
    scratchReveal: "ઘસી શકતા નથી? તારીખ બતાવો",
    scratchAria: "લગ્નની તારીખ જોવા માટે ઘસો",
    onwards: "થી",
    interviewTitle: "ખાસ મુલાકાત",
    qPrefix: "પ્ર. ",
    interview: [
      { q: "‘આઈ લવ યુ’ પહેલા કોણે કહ્યું?", a: "{groom}: મેં. {bride}: ખરેખર તો વેઈટરે." },
      { q: "સૌથી મોટો ઝઘડો?", a: "બંને: બિરયાનીમાં બટાકા જોઈએ કે નહીં. (ના જોઈએ. — સંપાદક)" },
      { q: "મહેમાનો માટે સંદેશ?", a: "ભૂખ્યા આવજો, ખુશ થઈને જજો." },
    ],
    storyKicker: "ખાસ લેખ",
    storyTitle: "એક પ્રેમકથા",
    storyTitleEm: "{n} હેડલાઇનમાં",
    galleryKicker: "ફોટો ફીચર",
    galleryTitle: "કૅમેરામાં",
    galleryTitleEm: "કેદ",
    galleryHint: "મોટો જોવા માટે ફોટો પર ટૅપ કરો",
    photo: "ફોટો",
    closeViewer: "બંધ કરો",
    prevPhoto: "પાછલો ફોટો",
    nextPhoto: "આગળનો ફોટો",
    classifiedsTitle: "ક્લાસિફાઇડ — પ્રસંગો અને જાહેર સૂચનાઓ",
    directions: "રસ્તો",
    calendar: "+ કૅલેન્ડર",
    calendarReady: "કૅલેન્ડર ફાઇલ તૈયાર",
    puzzleTitle: "પઝલ કોર્નર · શબ્દ ગૂંચવણ",
    puzzleClues: ["ઉજવણીનું શહેર", "વરરાજાનું નામ", "કન્યાનું નામ"],
    puzzleSolved: "પઝલ ચેમ્પિયન! વધારાની રસમલાઈ માટે લગ્નમાં આ બતાવજો.",
    check: "તપાસો",
    notQuite: "બરાબર નથી — ફરી પ્રયત્ન કરો",
    unscramble: "{word} ગોઠવો",
    horoscopeTitle: "રાશિફળ",
    horoscope: [
      { sign: "મેષ", text: "તમારા ભવિષ્યમાં ડાન્સ ફ્લોર છે. વિરોધ નિરર્થક છે." },
      { sign: "વૃષભ", text: "બીજી વાર પીરસવાનું તમારા તારામાં લખાયું છે. અને ત્રીજી વાર પણ." },
      { sign: "મિથુન", text: "તમને પૂછવામાં આવશે “તમારાં લગ્ન ક્યારે?” જવાબ તૈયાર રાખજો." },
      { sign: "કર્ક", text: "વિદાય વખતે આંસુ. રૂમાલ સાથે રાખજો, બે હોય તો સારું." },
      { sign: "સિંહ", text: "સંગીત સંધ્યામાં સ્પૉટલાઇટ તમને શોધશે. છવાઈ જાઓ." },
      { sign: "કન્યા", text: "નેપકિન એકસરખા નથી તે તમને દેખાશે. જવા દો." },
    ],
    funAd: { title: "ખોવાયું: એક દિલ", text: "છેલ્લે {city}માં જોવાયું. મળ્યું: {bride}ને. ઇનામ: જીવનભરની ચા." },
    lettersTitle: "તંત્રીને પત્રો · RSVP",
    lettersDeadline: "પત્રો {date} સુધી સ્વીકારાશે",
    stamp: "છાપું રોકો!",
    nameLabel: "આપનું નામ",
    yes: "મને ગણજો",
    no: "ખેદ સાથે ના",
    guests: "મહેમાનો",
    justMe: "ફક્ત હું",
    phone: "ફોન (વૈકલ્પિક)",
    letter: "આપનો પત્ર (વૈકલ્પિક)",
    letterPlaceholder: "આદરણીય તંત્રી, …",
    send: "છાપવા મોકલો",
    preview: "પૂર્વદર્શન — આમંત્રણ પ્રકાશિત થયા પછી દરેક પત્ર દંપતીના ડેશબોર્ડમાં આવશે.",
    publishedTitle: "પ્રકાશિત પત્રો",
    published: [
      { text: "આદરણીય તંત્રી, સગાઈના દિવસથી હું આ લગ્ન માટે તૈયાર છું. મારાં કપડાં તો એના પહેલાંથી તૈયાર છે.", by: "માસી, {city}" },
      { text: "ડીજે ઓછામાં ઓછું એક 90ના દાયકાનું ગીત વગાડે તેની ખાતરી કરજો. મારાં ઘૂંટણ અને હું તૈયાર છીએ.", by: "કાકા" },
    ],
    breakingYes: "તાજા ખબર: {NAME} હાજર રહેશે",
    breakingNo: "તાજા ખબર: {NAME} દૂરથી આશીર્વાદ મોકલે છે",
    defaultYes: "આદરણીય તંત્રી, હું આવીશ. મીઠાઈ કાઉન્ટર પાસે મારી જગ્યા રાખજો.",
    defaultNo: "આદરણીય તંત્રી, હું આવી શકીશ નહીં, પણ મારા આશીર્વાદ આવશે.",
    letterToast: "આપનો પત્ર આવતા અંકમાં છે",
    back: "પ્રેમથી છપાયેલું અને પ્રકાશિત",
    quickActions: "ઝડપી ક્રિયાઓ",
    dockRsvp: "RSVP",
    dockEvents: "પ્રસંગો",
    dockMusic: "સંગીત",
    playMusic: "સંગીત વગાડો",
    share: "શેર કરો",
    linkCopied: "લિંક કૉપિ થઈ",
    audioUnsupported: "ઑડિયો સપોર્ટેડ નથી",
    ticker: [
      "તાજા ખબર: {GROOM} અને {BRIDE} પરણશે",
      "પ્રેમનો સેન્સેક્સ સર્વોચ્ચ સપાટીએ",
      "ચાના ભાવ સ્થિર",
      "ડીજે બુક, પ્લેલિસ્ટ પર વાટાઘાટ ચાલુ",
      "જાનનો માર્ગ જાહેર — ટ્રાફિક પોલીસ સાવધ",
      "નાનીએ મેનુ મંજૂર કર્યું (આખરે)",
    ],
  },
  hi: {
    masthead: "The Shaadi Times",
    volume: "वर्ष I · अंक 1",
    edition: "{city} संस्करण",
    price: "मूल्य: आपकी उपस्थिति",
    motto: "“छपने लायक सारा प्यार”",
    weatherLine: "मौसम: नाचने की 100% संभावना",
    tickerLabel: "समाचार पट्टी",
    gateExtra: "ख़ास ख़बर! ख़ास ख़बर!",
    gateHeadline: "{groom} और {bride} की शादी!",
    gateSub: "दोनों परिवार: “बिल्कुल हैरान नहीं”",
    gateButton: "पूरी ख़बर पढ़ें →",
    gateSkip: "छोड़ें",
    leadHeadline: "ऐलान: {groom} और {bride} बंधेंगे विवाह-बंधन में",
    leadDeck: "जोड़े ने शादी की घोषणा की; दोनों परिवार: “बिल्कुल हैरान नहीं”",
    leadByline: "हमारे विशेष संवाददाता द्वारा · {city}",
    leadCaption: "आंटियों के आने से कुछ पल पहले खींची गई स्थल की तस्वीर। (फ़ाइल फ़ोटो)",
    leadPull: "“हम संयोग से मिले। पसंद से साथ रहे।”",
    leadIntro: "{CITY} — एक ऐसी घटना में जिससे किसी को ज़रा भी हैरानी नहीं हुई, {groom} और {bride} ने {date} को विवाह करने की पुष्टि की है।",
    leadClosing: "{city} में उत्सव चलेगा। पाठकों को सलाह है कि समय, स्थान और पहनावे के लिए इस पन्ने के क्लासिफ़ाइड देखें और उसी हिसाब से कैलेंडर ख़ाली रखें।",
    marketTitle: "बाज़ार भाव",
    marketRows: [
      { label: "प्यार सूचकांक", value: "100%", direction: "up" },
      { label: "माँओं का धैर्य", value: "12%", direction: "down" },
      { label: "गुलाब जामुन वायदा", value: "340%", direction: "up" },
      { label: "दूल्हे की नींद", value: "64%", direction: "down" },
    ],
    chartLabel: "शादी का दिन →",
    chartCaption: "चार्ट: {groom} की घबराहट का सूचकांक",
    weatherTitle: "मौसम",
    weatherHeadline: "{dm} · साफ़ आसमान",
    weatherText: "समारोह के बाद कॉन्फ़ेटी की भारी बौछार की संभावना। पूरे समय ख़ुशी के आँसुओं की हल्की फुहार।",
    countdownTitle: "छपने में दिन",
    days: "दिन",
    hours: "घंटे",
    minutes: "मिनट",
    seconds: "सेकंड",
    scratchHint: "सुनहरा वर्क खुरचें",
    scratchReveal: "खुरच नहीं पा रहे? तारीख़ दिखाएँ",
    scratchAria: "शादी की तारीख़ देखने के लिए खुरचें",
    onwards: "से",
    interviewTitle: "ख़ास मुलाक़ात",
    qPrefix: "प्र. ",
    interview: [
      { q: "‘आई लव यू’ पहले किसने कहा?", a: "{groom}: मैंने। {bride}: असल में, वेटर ने।" },
      { q: "सबसे बड़ी लड़ाई?", a: "दोनों: बिरयानी में आलू होना चाहिए या नहीं। (नहीं होना चाहिए। — संपादक)" },
      { q: "मेहमानों के लिए संदेश?", a: "भूखे आइए, ख़ुश होकर जाइए।" },
    ],
    storyKicker: "विशेष फ़ीचर",
    storyTitle: "एक प्रेम कहानी",
    storyTitleEm: "{n} सुर्ख़ियों में",
    galleryKicker: "फ़ोटो फ़ीचर",
    galleryTitle: "कैमरे में",
    galleryTitleEm: "क़ैद",
    galleryHint: "बड़ा देखने के लिए फ़ोटो पर टैप करें",
    photo: "फ़ोटो",
    closeViewer: "बंद करें",
    prevPhoto: "पिछला फ़ोटो",
    nextPhoto: "अगला फ़ोटो",
    classifiedsTitle: "क्लासिफ़ाइड — समारोह और सार्वजनिक सूचनाएँ",
    directions: "रास्ता",
    calendar: "+ कैलेंडर",
    calendarReady: "कैलेंडर फ़ाइल तैयार",
    puzzleTitle: "पहेली कोना · शब्द जुगाड़",
    puzzleClues: ["उत्सव का शहर", "दूल्हे का नाम", "दुल्हन का नाम"],
    puzzleSolved: "पहेली चैम्पियन! अतिरिक्त रसमलाई के लिए शादी में यह दिखाइए।",
    check: "जाँचें",
    notQuite: "ठीक नहीं — फिर कोशिश करें",
    unscramble: "{word} सुलझाएँ",
    horoscopeTitle: "राशिफल",
    horoscope: [
      { sign: "मेष", text: "आपके भविष्य में डांस फ़्लोर है। विरोध बेकार है।" },
      { sign: "वृषभ", text: "दूसरी बार परोसना आपके सितारों में लिखा है। और तीसरी बार भी।" },
      { sign: "मिथुन", text: "आपसे पूछा जाएगा “आपकी शादी कब है?” जवाब तैयार रखिए।" },
      { sign: "कर्क", text: "विदाई पर आँसू। रूमाल साथ रखिए, दो हों तो बेहतर।" },
      { sign: "सिंह", text: "संगीत संध्या में स्पॉटलाइट आपको ढूँढ लेगी। छा जाइए।" },
      { sign: "कन्या", text: "आप देखेंगे कि नैपकिन मेल नहीं खाते। जाने दीजिए।" },
    ],
    funAd: { title: "खोया: एक दिल", text: "आख़िरी बार {city} में देखा गया। मिला: {bride} को। इनाम: उम्र भर की चाय।" },
    lettersTitle: "संपादक के नाम पत्र · RSVP",
    lettersDeadline: "पत्र {date} तक स्वीकार किए जाएँगे",
    stamp: "छपाई रोको!",
    nameLabel: "आपका नाम",
    yes: "मुझे गिन लें",
    no: "खेद सहित नहीं",
    guests: "मेहमान",
    justMe: "सिर्फ़ मैं",
    phone: "फ़ोन (वैकल्पिक)",
    letter: "आपका पत्र (वैकल्पिक)",
    letterPlaceholder: "आदरणीय संपादक, …",
    send: "छपने भेजें",
    preview: "पूर्वावलोकन — निमंत्रण प्रकाशित होने के बाद हर पत्र जोड़े के डैशबोर्ड में पहुँचेगा।",
    publishedTitle: "प्रकाशित पत्र",
    published: [
      { text: "आदरणीय संपादक, मैं सगाई के दिन से इस शादी के लिए तैयार हूँ। मेरे कपड़े तो उससे भी पहले से तैयार हैं।", by: "मौसी, {city}" },
      { text: "कृपया सुनिश्चित करें कि डीजे कम से कम एक गाना 90 के दशक का बजाए। मेरे घुटने और मैं तैयार हैं।", by: "चाचा जी" },
    ],
    breakingYes: "ताज़ा ख़बर: {NAME} की उपस्थिति पक्की",
    breakingNo: "ताज़ा ख़बर: {NAME} ने दूर से आशीर्वाद भेजा",
    defaultYes: "आदरणीय संपादक, मेरी उपस्थिति पक्की है। मिठाई काउंटर के पास मेरे लिए एक कुर्सी रखिएगा।",
    defaultNo: "आदरणीय संपादक, मेरा आना संभव नहीं, पर मेरा आशीर्वाद ज़रूर पहुँचेगा।",
    letterToast: "आपका पत्र अगले संस्करण में है",
    back: "प्यार से छपा और प्रकाशित",
    quickActions: "त्वरित क्रियाएँ",
    dockRsvp: "RSVP",
    dockEvents: "समारोह",
    dockMusic: "संगीत",
    playMusic: "संगीत चलाएँ",
    share: "साझा करें",
    linkCopied: "लिंक कॉपी हुआ",
    audioUnsupported: "ऑडियो समर्थित नहीं है",
    ticker: [
      "ताज़ा ख़बर: {GROOM} और {BRIDE} की शादी",
      "प्यार का सेंसेक्स रिकॉर्ड ऊँचाई पर",
      "चाय के दाम स्थिर",
      "डीजे बुक, प्लेलिस्ट पर बातचीत जारी",
      "बारात का रूट घोषित — ट्रैफ़िक पुलिस सतर्क",
      "नानी ने मेन्यू पास किया (आख़िरकार)",
    ],
  },
};

/** Fills {groom} {bride} {city} {date} {dm} {n} {name} and their capitalised forms. */
export function fill(text: string, v: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => {
    if (k in v) return v[k];
    const lower = k.toLowerCase();
    if (k !== lower && lower in v) return v[lower].toUpperCase();
    return m;
  });
}

const IST = "Asia/Kolkata";
const fmt = (locale: SiteLocale, o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: IST }).format(d);
const noon = (ymd: string) => new Date(`${ymd}T12:00:00+05:30`);

/** "Sunday, 29 November 2026" */
export function weekdayDate(ymd: string, locale: SiteLocale): string {
  const d = noon(ymd);
  return `${fmt(locale, { weekday: "long" }, d)}, ${fmt(locale, { day: "numeric" }, d)} ${fmt(locale, { month: "long" }, d)} ${fmt(locale, { year: "numeric" }, d)}`;
}

/** "29.11.2026" */
export function dateDots(ymd: string): string {
  const [y, m, d] = ymd.split("-");
  return `${d}.${m}.${y}`;
}

/** "29 Nov" */
export function dayMonth(ymd: string, locale: SiteLocale): string {
  const d = noon(ymd);
  return `${fmt(locale, { day: "numeric" }, d)} ${fmt(locale, { month: "short" }, d)}`;
}

/** Classified-ad line parts: "FRI 27 NOV" and "11:00 AM" (IST). */
export function adWhen(iso: string, locale: SiteLocale): { day: string; time: string } {
  const d = new Date(iso);
  return {
    day: `${fmt(locale, { weekday: "short" }, d)} ${fmt(locale, { day: "numeric" }, d)} ${fmt(locale, { month: "short" }, d)}`.toUpperCase(),
    time: fmt(locale, { hour: "numeric", minute: "2-digit", hour12: true }, d).toUpperCase(),
  };
}

/** A fixed shuffle of the letters of a word (the original's seeded scramble); never equals the word itself. */
export function scramble(word: string): string {
  const w = word.toUpperCase();
  const a = w.split("");
  let s = 0;
  for (let i = 0; i < word.length; i++) s += word.charCodeAt(i);
  for (let j = a.length - 1; j > 0; j--) {
    s = (s * 9301 + 49297) % 233280;
    const k = Math.floor((s / 233280) * (j + 1));
    const t = a[j];
    a[j] = a[k];
    a[k] = t;
  }
  const r = a.join("");
  return r === w ? a.reverse().join("") : r;
}
