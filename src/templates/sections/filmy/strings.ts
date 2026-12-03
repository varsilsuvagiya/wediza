import type { SiteLocale } from "../../engine/types";

/**
 * Words of Filmy Forever. Placeholders: {groom} {bride} {city} {date} {ddmmyyyy} {n} {name} {show} {id} (and {GROOM} {BRIDE} {CITY} in capitals).
 * The film's own jokes (certificate rows, credits, trailer scenes, reviews) are written here, so a site that sets none of `data.film`
 * still reads like the original design. Gujarati and Hindi are machine-written: needs a native review.
 */
export type FilmyCopy = {
  // dock and toasts
  quickActions: string;
  dockRsvp: string;
  dockEvents: string;
  dockMusic: string;
  playMusic: string;
  share: string;
  linkCopied: string;
  audioUnsupported: string;
  calendarReady: string;
  // opening
  gateLine: string;
  gateButton: string;
  gateSound: string;
  gateSkip: string;
  // poster
  presenter: string;
  /** The families, when the site has none ("The families"). */
  famNone: string;
  starring: string;
  title: string;
  tagline: string;
  release: string;
  stars: string;
  review: string;
  billing: string;
  // certificate + countdown
  certKicker: string;
  certTitle: string;
  certTitleEm: string;
  certHeading: string;
  certSub: string;
  certRows: { label: string; value: string }[];
  stampBig: string;
  stampSmall: string;
  marquee: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  scratchHint: string;
  scratchReveal: string;
  scratchAria: string;
  onwards: string;
  // credits
  creditsKicker: string;
  creditsTitle: string;
  creditsTitleEm: string;
  creditsHint: string;
  creditsLabel: string;
  roll: { role: string; who: string; as?: string; big?: boolean }[];
  // plot
  storyKicker: string;
  storyTitle: string;
  storyTitleEm: string;
  act: string;
  // trailer
  trailerKicker: string;
  trailerTitle: string;
  trailerTitleEm: string;
  swipe: string;
  scene: string;
  take: string;
  rollLabel: string;
  scenes: { take: string; roll: string; title: string; text: string }[];
  // stills
  galleryKicker: string;
  galleryTitle: string;
  galleryTitleEm: string;
  galleryHint: string;
  photo: string;
  closeViewer: string;
  prevPhoto: string;
  nextPhoto: string;
  // interval
  intervalTitle: string;
  intervalEmoji: string;
  intervalLine: string;
  // soundtrack
  ostKicker: string;
  ostTitle: string;
  ostTitleEm: string;
  side: string;
  track: string;
  directions: string;
  addCal: string;
  // box office
  boKicker: string;
  boTitle: string;
  boTitleEm: string;
  boDeadline: string;
  screenLabel: string;
  namePh: string;
  phonePh: string;
  book: string;
  cant: string;
  free: string;
  yours: string;
  vip: string;
  seatsAria: string;
  seat: string;
  reserved: string;
  showName: string;
  toastBooked: string;
  noTitle: string;
  noText: string;
  toastMax: string;
  toastPick: string;
  toastName: string;
  toastError: string;
  admit: string;
  guest: string;
  show: string;
  screen: string;
  seats: string;
  admitBig: string;
  producers: string;
  preview: string;
  // reviews
  reviewsKicker: string;
  reviewsTitle: string;
  reviewsTitleEm: string;
  reviews: { stars: string; quote: string; by: string }[];
  // the end
  endTitle: string;
  endQ: string;
  endLine: string;
};

/** Fills {placeholders} (and the upper-case versions of the names and the city). */
export function fill(text: string, v: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => {
    if (k in v) return String(v[k]);
    const low = k.toLowerCase();
    if (k === k.toUpperCase() && low in v) return String(v[low]).toUpperCase();
    return m;
  });
}

export const filmyCopy: Record<SiteLocale, FilmyCopy> = {
  en: {
    quickActions: "Quick actions",
    dockRsvp: "🎟 RSVP",
    dockEvents: "Events",
    dockMusic: "Music",
    playMusic: "Play music",
    share: "Share",
    linkCopied: "Link copied",
    audioUnsupported: "Audio not supported",
    calendarReady: "Calendar file ready",
    gateLine: "A wedding in cinemas near you · {ddmmyyyy}",
    gateButton: "▶ START THE SHOW",
    gateSound: "Sound on for the full experience 🍿",
    gateSkip: "Skip",
    presenter: "{FAMLINE} PRESENT",
    famNone: "The families",
    starring: "STARRING",
    title: "FILMY\nFOREVER",
    tagline: "Two hearts. One very big, very filmy wedding.",
    release: "IN MANDAPS {dots}",
    stars: "★★★★★",
    review: "“Blockbuster of the year” — The Family WhatsApp Group",
    billing: "A WEDIZA PRODUCTION · STORY {GROOM} & {BRIDE} · SCREENPLAY BOTH MOTHERS · DIALOGUES {BRIDE} (MOSTLY) · MUSIC THE DHOL WALA · CHOREOGRAPHY CHINTU (AGE 9) · COSTUMES BUA JI'S OPINIONS · FILMED ON LOCATION IN {CITY}",
    certKicker: "Officially certified",
    certTitle: "Certificate",
    certTitleEm: "of love",
    certHeading: "CERTIFICATE OF LOVE",
    certSub: "Issued by the Board of Aunties & Uncles",
    certRows: [
      { label: "Title", value: "{title}" },
      { label: "Category", value: "U — Unlimited Affection" },
      { label: "Suitable for", value: "All Mausis, Chachas, neighbours & that one uninvited cousin" },
      { label: "Language", value: "Hinglish, with Punjabi subtitles" },
      { label: "Running time", value: "Forever (with interval)" },
      { label: "Warnings", value: "Dancing, happy tears, excessive gulab jamun" },
    ],
    stampBig: "U",
    stampSmall: "UNLIMITED AFFECTION",
    marquee: "★ NOW SHOWING IN ★",
    days: "DAYS",
    hours: "HRS",
    minutes: "MIN",
    seconds: "SEC",
    scratchHint: "Scratch the gold leaf",
    scratchReveal: "Can't scratch? Show me the date",
    scratchAria: "Scratch to reveal the wedding date",
    onwards: "onwards",
    creditsKicker: "Cast & crew",
    creditsTitle: "The",
    creditsTitleEm: "credits",
    creditsHint: "Touch and hold to pause the credits",
    creditsLabel: "Cast credits",
    roll: [
      { role: "Starring", who: "{groom}", as: "as The Hero Who Finally Replied", big: true },
      { role: "and", who: "{bride}", as: "as The Heroine Who Was Always Right", big: true },
      { role: "Produced by", who: "{families}" },
      { role: "Executive producer", who: "Dadi (final approval)" },
      { role: "Special appearance", who: "Pinky Bua's Opinions" },
      { role: "Comic relief", who: "The College Gang" },
      { role: "Choreography", who: "Chintu, age 9" },
      { role: "Catering & emotional support", who: "The Family Kitchen" },
      { role: "Stunts", who: "Mama Ji on the dance floor" },
      { role: "Continuity", who: "The Family WhatsApp Group" },
      { role: "No hearts were broken", who: "in the making of this film" },
    ],
    storyKicker: "The plot",
    storyTitle: "The story",
    storyTitleEm: "so far",
    act: "ACT",
    trailerKicker: "The trailer",
    trailerTitle: "Scene",
    trailerTitleEm: "by scene",
    swipe: "SWIPE FOR MORE SCENES →",
    scene: "SCENE",
    take: "TAKE",
    rollLabel: "ROLL",
    scenes: [],
    galleryKicker: "Behind the scenes",
    galleryTitle: "Stills",
    galleryTitleEm: "from the set",
    galleryHint: "TAP A STILL TO SEE IT BIGGER",
    photo: "Photo",
    closeViewer: "Close",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
    intervalTitle: "INTERVAL",
    intervalEmoji: "🥟☕",
    intervalLine: "Grab a samosa. The second half is the wedding.",
    ostKicker: "Original soundtrack",
    ostTitle: "The",
    ostTitleEm: "events",
    side: "SIDE A",
    track: "TRACK",
    directions: "Directions →",
    addCal: "Add to calendar +",
    boKicker: "Box office · RSVP",
    boTitle: "Book your",
    boTitleEm: "seats",
    boDeadline: "Bookings close {deadline}",
    screenLabel: "SCREEN · MANDAP THIS WAY",
    namePh: "Name on the ticket",
    phonePh: "Phone (optional)",
    book: "BOOK TICKETS",
    cant: "CAN'T MAKE IT",
    free: "Free",
    yours: "Yours",
    vip: "Family VIP",
    seatsAria: "Choose your seats",
    seat: "Seat",
    reserved: "reserved",
    showName: "The Premiere",
    toastBooked: "Tickets booked! See you at the premiere",
    noTitle: "We'll miss you",
    noText: "Thank you, {name}. We'll save you a samosa — and the highlights reel.",
    toastMax: "Max {n} seats per booking",
    toastPick: "Pick at least one seat 🎟",
    toastName: "Add your name first",
    toastError: "Something went wrong",
    admit: "Admit {n} · {show}",
    guest: "Guest",
    show: "Show",
    screen: "Screen",
    seats: "Seats",
    admitBig: "ADMIT",
    producers: "Message from the producers",
    preview: "Demo — on your website, every booking arrives in your dashboard and on WhatsApp.",
    reviewsKicker: "Early reviews",
    reviewsTitle: "Critics are",
    reviewsTitleEm: "crying",
    reviews: [
      { stars: "★★★★★", quote: "Two hankies. Maybe three.", by: "The Groom's Mom" },
      { stars: "★★★★½", quote: "Would be five stars if the DJ plays my song.", by: "Pinky Bua" },
      { stars: "★★★★★", quote: "Better plot than every serial I watch.", by: "Dadi" },
    ],
    endTitle: "THE END",
    endQ: "?",
    endLine: "Yeh toh bas trailer tha.",
  },
  gu: {
    quickActions: "ઝડપી ક્રિયાઓ",
    dockRsvp: "🎟 RSVP",
    dockEvents: "પ્રસંગો",
    dockMusic: "સંગીત",
    playMusic: "સંગીત વગાડો",
    share: "શેર કરો",
    linkCopied: "લિંક કૉપિ થઈ",
    audioUnsupported: "ઑડિયો સપોર્ટેડ નથી",
    calendarReady: "કૅલેન્ડર ફાઇલ તૈયાર",
    gateLine: "તમારી નજીકના સિનેમામાં એક લગ્ન · {ddmmyyyy}",
    gateButton: "▶ શો શરૂ કરો",
    gateSound: "પૂરા અનુભવ માટે અવાજ ચાલુ રાખો 🍿",
    gateSkip: "છોડો",
    presenter: "{FAMLINE} રજૂ કરે છે",
    famNone: "પરિવારો",
    starring: "મુખ્ય કલાકારો",
    title: "ફિલ્મી\nફૉરએવર",
    tagline: "બે દિલ. એક બહુ મોટા, બહુ ફિલ્મી લગ્ન.",
    release: "મંડપમાં {dots}",
    stars: "★★★★★",
    review: "“વર્ષની બ્લૉકબસ્ટર” — પરિવારનું વૉટ્સઍપ ગ્રુપ",
    billing: "એક વેદિઝા પ્રોડક્શન · વાર્તા {GROOM} અને {BRIDE} · પટકથા બંને માતાઓ · સંવાદ {BRIDE} (મોટા ભાગે) · સંગીત ઢોલવાળો · નૃત્ય નિર્દેશન ચિન્ટુ (ઉંમર 9) · કૉસ્ચ્યુમ બુઆજીના અભિપ્રાયો · શૂટિંગ {CITY}માં",
    certKicker: "અધિકૃત પ્રમાણિત",
    certTitle: "પ્રેમનું",
    certTitleEm: "પ્રમાણપત્ર",
    certHeading: "પ્રેમનું પ્રમાણપત્ર",
    certSub: "માસીઓ અને કાકાઓના બોર્ડ દ્વારા જારી",
    certRows: [
      { label: "શીર્ષક", value: "{title}" },
      { label: "શ્રેણી", value: "U — અમર્યાદ સ્નેહ" },
      { label: "યોગ્ય", value: "બધી માસીઓ, કાકાઓ, પડોશીઓ અને પેલા વણનોતર્યા ભાઈ-બહેન માટે" },
      { label: "ભાષા", value: "હિંગ્લિશ, પંજાબી સબટાઇટલ સાથે" },
      { label: "સમયગાળો", value: "હંમેશ માટે (ઇન્ટરવલ સાથે)" },
      { label: "ચેતવણી", value: "નાચગાન, ખુશીના આંસુ, ગુલાબજાંબુ વધુ પડતા" },
    ],
    stampBig: "U",
    stampSmall: "અમર્યાદ સ્નેહ",
    marquee: "★ હવે ચાલે છે ★",
    days: "દિવસ",
    hours: "કલાક",
    minutes: "મિનિટ",
    seconds: "સેકન્ડ",
    scratchHint: "સોનેરી વરખ ઘસો",
    scratchReveal: "ઘસી નથી શકતા? તારીખ બતાવો",
    scratchAria: "લગ્નની તારીખ જોવા ઘસો",
    onwards: "થી",
    creditsKicker: "કલાકારો અને ટીમ",
    creditsTitle: "ધ",
    creditsTitleEm: "ક્રેડિટ્સ",
    creditsHint: "ક્રેડિટ્સ અટકાવવા સ્પર્શ કરીને દબાવી રાખો",
    creditsLabel: "કલાકારોની ક્રેડિટ્સ",
    roll: [
      { role: "મુખ્ય ભૂમિકામાં", who: "{groom}", as: "ધ હીરો જેણે આખરે જવાબ આપ્યો", big: true },
      { role: "અને", who: "{bride}", as: "ધ હિરોઇન જે હંમેશા સાચી હતી", big: true },
      { role: "નિર્માતા", who: "{families}" },
      { role: "કાર્યકારી નિર્માતા", who: "દાદી (અંતિમ મંજૂરી)" },
      { role: "ખાસ હાજરી", who: "પિંકી બુઆના અભિપ્રાયો" },
      { role: "હાસ્ય", who: "કૉલેજની ટોળકી" },
      { role: "નૃત્ય નિર્દેશન", who: "ચિન્ટુ, ઉંમર 9" },
      { role: "ભોજન અને ભાવનાત્મક ટેકો", who: "ઘરનું રસોડું" },
      { role: "સ્ટંટ", who: "મામાજી ડાન્સ ફ્લોર પર" },
      { role: "સાતત્ય", who: "પરિવારનું વૉટ્સઍપ ગ્રુપ" },
      { role: "કોઈ દિલ તૂટ્યું નથી", who: "આ ફિલ્મ બનાવવામાં" },
    ],
    storyKicker: "કથાનક",
    storyTitle: "અત્યાર સુધીની",
    storyTitleEm: "વાર્તા",
    act: "અંક",
    trailerKicker: "ટ્રેલર",
    trailerTitle: "દૃશ્ય",
    trailerTitleEm: "દૃશ્ય",
    swipe: "વધુ દૃશ્યો માટે સ્વાઇપ કરો →",
    scene: "દૃશ્ય",
    take: "ટેક",
    rollLabel: "રોલ",
    scenes: [],
    galleryKicker: "પડદા પાછળ",
    galleryTitle: "સેટ પરથી",
    galleryTitleEm: "સ્ટિલ્સ",
    galleryHint: "મોટું જોવા સ્ટિલ ટૅપ કરો",
    photo: "ફોટો",
    closeViewer: "બંધ કરો",
    prevPhoto: "પાછલો ફોટો",
    nextPhoto: "આગળનો ફોટો",
    intervalTitle: "ઇન્ટરવલ",
    intervalEmoji: "🥟☕",
    intervalLine: "સમોસું લઈ લો. બીજો ભાગ લગ્ન છે.",
    ostKicker: "ઓરિજિનલ સાઉન્ડટ્રેક",
    ostTitle: "ધ",
    ostTitleEm: "પ્રસંગો",
    side: "સાઇડ A",
    track: "ટ્રેક",
    directions: "રસ્તો →",
    addCal: "કૅલેન્ડરમાં ઉમેરો +",
    boKicker: "બૉક્સ ઑફિસ · RSVP",
    boTitle: "તમારી",
    boTitleEm: "સીટ બુક કરો",
    boDeadline: "બુકિંગ બંધ થશે {deadline}",
    screenLabel: "સ્ક્રીન · મંડપ આ તરફ",
    namePh: "ટિકિટ પર નામ",
    phonePh: "ફોન (વૈકલ્પિક)",
    book: "ટિકિટ બુક કરો",
    cant: "આવી શકીશું નહીં",
    free: "ખાલી",
    yours: "તમારી",
    vip: "પરિવાર VIP",
    seatsAria: "તમારી સીટ પસંદ કરો",
    seat: "સીટ",
    reserved: "આરક્ષિત",
    showName: "ધ પ્રીમિયર",
    toastBooked: "ટિકિટ બુક થઈ ગઈ! પ્રીમિયરમાં મળીશું",
    noTitle: "અમે તમને યાદ કરીશું",
    noText: "આભાર, {name}. અમે તમારા માટે એક સમોસું અને હાઇલાઇટ્સ રીલ બચાવી રાખીશું.",
    toastMax: "એક બુકિંગમાં વધુમાં વધુ {n} સીટ",
    toastPick: "ઓછામાં ઓછી એક સીટ પસંદ કરો 🎟",
    toastName: "પહેલા તમારું નામ લખો",
    toastError: "કંઈક ખોટું થયું",
    admit: "{n} પ્રવેશ · {show}",
    guest: "મહેમાન",
    show: "શો",
    screen: "સ્ક્રીન",
    seats: "સીટ",
    admitBig: "પ્રવેશ",
    producers: "નિર્માતાઓનો સંદેશ",
    preview: "ડેમો — તમારી વેબસાઇટ પર દરેક બુકિંગ તમારા ડૅશબોર્ડ અને વૉટ્સઍપ પર આવે છે.",
    reviewsKicker: "પ્રારંભિક સમીક્ષાઓ",
    reviewsTitle: "વિવેચકો",
    reviewsTitleEm: "રડી પડ્યા",
    reviews: [
      { stars: "★★★★★", quote: "બે રૂમાલ. કદાચ ત્રણ.", by: "વરની મમ્મી" },
      { stars: "★★★★½", quote: "ડીજે મારું ગીત વગાડે તો પાંચ સ્ટાર.", by: "પિંકી બુઆ" },
      { stars: "★★★★★", quote: "હું જોઉં છું તે દરેક સિરિયલ કરતાં સારી વાર્તા.", by: "દાદી" },
    ],
    endTitle: "સમાપ્ત",
    endQ: "?",
    endLine: "આ તો બસ ટ્રેલર હતું.",
  },
  hi: {
    quickActions: "त्वरित कार्य",
    dockRsvp: "🎟 RSVP",
    dockEvents: "समारोह",
    dockMusic: "संगीत",
    playMusic: "संगीत चलाएँ",
    share: "शेयर करें",
    linkCopied: "लिंक कॉपी हुआ",
    audioUnsupported: "ऑडियो समर्थित नहीं है",
    calendarReady: "कैलेंडर फ़ाइल तैयार",
    gateLine: "आपके नज़दीकी सिनेमा में एक शादी · {ddmmyyyy}",
    gateButton: "▶ शो शुरू करें",
    gateSound: "पूरे अनुभव के लिए आवाज़ चालू रखें 🍿",
    gateSkip: "छोड़ें",
    presenter: "{FAMLINE} प्रस्तुत करते हैं",
    famNone: "परिवार",
    starring: "मुख्य कलाकार",
    title: "फ़िल्मी\nफ़ॉरएवर",
    tagline: "दो दिल। एक बहुत बड़ी, बहुत फ़िल्मी शादी।",
    release: "मंडप में {dots}",
    stars: "★★★★★",
    review: "“साल की ब्लॉकबस्टर” — परिवार का व्हाट्सऐप ग्रुप",
    billing: "एक वेदिज़ा प्रोडक्शन · कहानी {GROOM} और {BRIDE} · पटकथा दोनों माँएँ · संवाद {BRIDE} (ज़्यादातर) · संगीत ढोल वाला · नृत्य निर्देशन चिंटू (उम्र 9) · कॉस्ट्यूम बुआ जी की राय · शूटिंग {CITY} में",
    certKicker: "आधिकारिक रूप से प्रमाणित",
    certTitle: "प्रेम का",
    certTitleEm: "प्रमाणपत्र",
    certHeading: "प्रेम का प्रमाणपत्र",
    certSub: "मौसियों और चाचाओं के बोर्ड द्वारा जारी",
    certRows: [
      { label: "शीर्षक", value: "{title}" },
      { label: "श्रेणी", value: "U — असीमित स्नेह" },
      { label: "उपयुक्त", value: "सभी मौसियों, चाचाओं, पड़ोसियों और उस बिन बुलाए कज़िन के लिए" },
      { label: "भाषा", value: "हिंग्लिश, पंजाबी सबटाइटल के साथ" },
      { label: "अवधि", value: "हमेशा के लिए (इंटरवल के साथ)" },
      { label: "चेतावनी", value: "नाच-गाना, ख़ुशी के आँसू, ज़रूरत से ज़्यादा गुलाब जामुन" },
    ],
    stampBig: "U",
    stampSmall: "असीमित स्नेह",
    marquee: "★ अब चल रही है ★",
    days: "दिन",
    hours: "घंटे",
    minutes: "मिनट",
    seconds: "सेकंड",
    scratchHint: "सुनहरा वरक़ खुरचिए",
    scratchReveal: "खुरच नहीं पा रहे? तारीख़ दिखाइए",
    scratchAria: "शादी की तारीख़ देखने के लिए खुरचिए",
    onwards: "से",
    creditsKicker: "कलाकार और टीम",
    creditsTitle: "द",
    creditsTitleEm: "क्रेडिट्स",
    creditsHint: "क्रेडिट्स रोकने के लिए छूकर दबाए रखें",
    creditsLabel: "कलाकारों के क्रेडिट्स",
    roll: [
      { role: "मुख्य भूमिका में", who: "{groom}", as: "द हीरो जिसने आख़िरकार जवाब दिया", big: true },
      { role: "और", who: "{bride}", as: "द हीरोइन जो हमेशा सही थी", big: true },
      { role: "निर्माता", who: "{families}" },
      { role: "कार्यकारी निर्माता", who: "दादी (अंतिम मंज़ूरी)" },
      { role: "विशेष उपस्थिति", who: "पिंकी बुआ की राय" },
      { role: "हास्य", who: "कॉलेज की टोली" },
      { role: "नृत्य निर्देशन", who: "चिंटू, उम्र 9" },
      { role: "खान-पान और भावनात्मक सहारा", who: "घर की रसोई" },
      { role: "स्टंट", who: "मामा जी डांस फ़्लोर पर" },
      { role: "निरंतरता", who: "परिवार का व्हाट्सऐप ग्रुप" },
      { role: "कोई दिल नहीं टूटा", who: "इस फ़िल्म को बनाने में" },
    ],
    storyKicker: "कथानक",
    storyTitle: "अब तक की",
    storyTitleEm: "कहानी",
    act: "अंक",
    trailerKicker: "ट्रेलर",
    trailerTitle: "दृश्य",
    trailerTitleEm: "दर दृश्य",
    swipe: "और दृश्यों के लिए स्वाइप करें →",
    scene: "दृश्य",
    take: "टेक",
    rollLabel: "रोल",
    scenes: [],
    galleryKicker: "पर्दे के पीछे",
    galleryTitle: "सेट से",
    galleryTitleEm: "स्टिल्स",
    galleryHint: "बड़ा देखने के लिए स्टिल टैप करें",
    photo: "फ़ोटो",
    closeViewer: "बंद करें",
    prevPhoto: "पिछला फ़ोटो",
    nextPhoto: "अगला फ़ोटो",
    intervalTitle: "इंटरवल",
    intervalEmoji: "🥟☕",
    intervalLine: "समोसा ले लीजिए। दूसरा हिस्सा शादी है।",
    ostKicker: "ओरिजिनल साउंडट्रैक",
    ostTitle: "द",
    ostTitleEm: "समारोह",
    side: "साइड A",
    track: "ट्रैक",
    directions: "रास्ता →",
    addCal: "कैलेंडर में जोड़ें +",
    boKicker: "बॉक्स ऑफ़िस · RSVP",
    boTitle: "अपनी",
    boTitleEm: "सीटें बुक करें",
    boDeadline: "बुकिंग बंद होगी {deadline}",
    screenLabel: "स्क्रीन · मंडप इस ओर",
    namePh: "टिकट पर नाम",
    phonePh: "फ़ोन (वैकल्पिक)",
    book: "टिकट बुक करें",
    cant: "नहीं आ पाएँगे",
    free: "ख़ाली",
    yours: "आपकी",
    vip: "परिवार VIP",
    seatsAria: "अपनी सीटें चुनें",
    seat: "सीट",
    reserved: "आरक्षित",
    showName: "द प्रीमियर",
    toastBooked: "टिकट बुक हो गए! प्रीमियर में मिलेंगे",
    noTitle: "हम आपको याद करेंगे",
    noText: "धन्यवाद, {name}। हम आपके लिए एक समोसा और हाइलाइट्स रील बचाकर रखेंगे।",
    toastMax: "एक बुकिंग में अधिकतम {n} सीटें",
    toastPick: "कम से कम एक सीट चुनें 🎟",
    toastName: "पहले अपना नाम लिखें",
    toastError: "कुछ गड़बड़ हो गई",
    admit: "{n} प्रवेश · {show}",
    guest: "मेहमान",
    show: "शो",
    screen: "स्क्रीन",
    seats: "सीटें",
    admitBig: "प्रवेश",
    producers: "निर्माताओं का संदेश",
    preview: "डेमो — आपकी वेबसाइट पर हर बुकिंग आपके डैशबोर्ड और व्हाट्सऐप पर आती है।",
    reviewsKicker: "शुरुआती समीक्षाएँ",
    reviewsTitle: "समीक्षक",
    reviewsTitleEm: "रो पड़े",
    reviews: [
      { stars: "★★★★★", quote: "दो रूमाल। शायद तीन।", by: "दूल्हे की मम्मी" },
      { stars: "★★★★½", quote: "डीजे मेरा गाना बजाए तो पाँच स्टार।", by: "पिंकी बुआ" },
      { stars: "★★★★★", quote: "मैं जो भी सीरियल देखती हूँ उन सबसे बेहतर कहानी।", by: "दादी" },
    ],
    endTitle: "समाप्त",
    endQ: "?",
    endLine: "यह तो बस ट्रेलर था।",
  },
};
