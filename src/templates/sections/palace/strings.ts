import type { SiteLocale, WeddingData } from "../../engine/types";

type PalaceStrings = {
  gateKicker: string;
  gateButton: string;
  gateHint: string;
  heroKicker: string;
  heroCue: string;
  storyKicker: string;
  storyTitle: string;
  storyTitleEm: string;
  countdownKicker: string;
  countdownTitle: string;
  scratchHint: string;
  scratchReveal: string;
  scratchAria: string;
  onwards: string;
  eventsKicker: string;
  /** "{n}" is replaced by the number of celebrations. */
  eventsTitle: string;
  eventsTitleEm: string;
  directions: string;
  addToCalendar: string;
  familiesKicker: string;
  familiesTitle: string;
  familiesTitleEm: string;
  groomFamily: string;
  brideFamily: string;
  galleryKicker: string;
  galleryTitle: string;
  galleryTitleEm: string;
  galleryHint: string;
  photo: string;
  closeViewer: string;
  prevPhoto: string;
  nextPhoto: string;
  venueKicker: string;
  venueTitle: string;
  venueTitleEm: string;
  mapButton: string;
  mapTitle: string;
  getDirections: string;
  travelKicker: string;
  travelTitle: string;
  travelTitleEm: string;
  rsvpKicker: string;
  rsvpTitle: string;
  rsvpTitleEm: string;
  rsvpRespondBy: string;
  yes: string;
  no: string;
  justMe: string;
  nGuests: string;
  functionsLabel: string;
  button: string;
  thanksYes: string;
  thanksNo: string;
  thankYouName: string;
  missYouName: string;
  finaleKicker: string;
  finaleLine: string;
  dockRsvp: string;
  dockEvents: string;
  dockMusic: string;
  quickActions: string;
  playMusic: string;
  share: string;
  calendarReady: string;
  linkCopied: string;
  audioUnsupported: string;
  styleSuffix: string;
  tryStyle: string;
};

/** Labels only Royal Palace uses (the shared SiteStrings cover names, phone, message, errors and so on). Gujarati and Hindi: please review. */
export const palaceStrings: Record<SiteLocale, PalaceStrings> = {
  en: {
    gateKicker: "Together with their families",
    gateButton: "ENTER OUR WEDDING",
    gateHint: "Best with sound · tap ♪ anytime",
    heroKicker: "We're getting married",
    heroCue: "SCROLL TO EXPLORE",
    storyKicker: "Our story",
    storyTitle: "Two people.",
    storyTitleEm: "One beautiful beginning.",
    countdownKicker: "Counting every second",
    countdownTitle: "Until we say “forever”",
    scratchHint: "Scratch the gold leaf",
    scratchReveal: "Can't scratch? Show me the date",
    scratchAria: "Scratch to reveal the wedding date",
    onwards: "onwards",
    eventsKicker: "The celebrations",
    eventsTitle: "{n} days of",
    eventsTitleEm: "joy",
    directions: "Get directions →",
    addToCalendar: "Add to calendar +",
    familiesKicker: "Our people",
    familiesTitle: "With the blessings of",
    familiesTitleEm: "our families",
    groomFamily: "The groom's family",
    brideFamily: "The bride's family",
    galleryKicker: "Gallery",
    galleryTitle: "Moments",
    galleryTitleEm: "so far",
    galleryHint: "Tap a photo to see it bigger",
    photo: "Photo",
    closeViewer: "Close",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
    venueKicker: "Location",
    venueTitle: "Find your way",
    venueTitleEm: "to us",
    mapButton: "📍 Tap to load the map",
    mapTitle: "Venue map",
    getDirections: "Get Directions",
    travelKicker: "Travel & stay",
    travelTitle: "Getting",
    travelTitleEm: "here",
    rsvpKicker: "RSVP",
    rsvpTitle: "Will you",
    rsvpTitleEm: "join us?",
    rsvpRespondBy: "Kindly respond by",
    yes: "Yes ❤️",
    no: "Sorry, can't make it",
    justMe: "Just me",
    nGuests: "{n} guests",
    functionsLabel: "Attending",
    button: "Send RSVP",
    thanksYes: "We can't wait to celebrate with you in {city}.",
    thanksNo: "Thank you for letting us know — you'll be in our hearts.",
    thankYouName: "Thank you, {name}!",
    missYouName: "We'll miss you, {name}.",
    finaleKicker: "Until then",
    finaleLine: "keep us in your hearts.",
    dockRsvp: "RSVP",
    dockEvents: "Events",
    dockMusic: "Music",
    quickActions: "Quick actions",
    playMusic: "Play music",
    share: "Share",
    calendarReady: "Calendar file ready",
    linkCopied: "Link copied",
    audioUnsupported: "Audio not supported",
    styleSuffix: "{name} style",
    tryStyle: "Try a style",
  },
  gu: {
    gateKicker: "પરિવારો સાથે",
    gateButton: "અમારા લગ્નમાં પ્રવેશ કરો",
    gateHint: "અવાજ સાથે શ્રેષ્ઠ · ક્યારેય ♪ ટૅપ કરો",
    heroKicker: "અમે લગ્ન કરી રહ્યાં છીએ",
    heroCue: "સ્ક્રોલ કરો",
    storyKicker: "અમારી વાર્તા",
    storyTitle: "બે વ્યક્તિ.",
    storyTitleEm: "એક સુંદર શરૂઆત.",
    countdownKicker: "દરેક પળ ગણતાં",
    countdownTitle: "“હંમેશાં” કહીએ ત્યાં સુધી",
    scratchHint: "સોનેરી પડ ઘસો",
    scratchReveal: "ઘસી શકતા નથી? તારીખ બતાવો",
    scratchAria: "લગ્નની તારીખ જોવા માટે ઘસો",
    onwards: "થી",
    eventsKicker: "ઉજવણીઓ",
    eventsTitle: "ખુશીના",
    eventsTitleEm: "{n} દિવસ",
    directions: "રસ્તો જુઓ →",
    addToCalendar: "કૅલેન્ડરમાં ઉમેરો +",
    familiesKicker: "અમારા સ્વજનો",
    familiesTitle: "આશીર્વાદ સાથે",
    familiesTitleEm: "અમારા પરિવારો",
    groomFamily: "વરપક્ષ",
    brideFamily: "કન્યાપક્ષ",
    galleryKicker: "ગૅલેરી",
    galleryTitle: "યાદગાર પળો",
    galleryTitleEm: "અત્યાર સુધી",
    galleryHint: "મોટું જોવા ફોટો પર ટૅપ કરો",
    photo: "ફોટો",
    closeViewer: "બંધ કરો",
    prevPhoto: "પાછલો ફોટો",
    nextPhoto: "આગલો ફોટો",
    venueKicker: "સ્થળ",
    venueTitle: "અમારા સુધી",
    venueTitleEm: "પહોંચવાનો રસ્તો",
    mapButton: "📍 નકશો ખોલવા ટૅપ કરો",
    mapTitle: "સ્થળનો નકશો",
    getDirections: "રસ્તો જુઓ",
    travelKicker: "મુસાફરી અને રોકાણ",
    travelTitle: "અહીં",
    travelTitleEm: "કેવી રીતે પહોંચવું",
    rsvpKicker: "RSVP",
    rsvpTitle: "શું આપ",
    rsvpTitleEm: "જોડાશો?",
    rsvpRespondBy: "કૃપા કરી જણાવો:",
    yes: "હા ❤️",
    no: "માફ કરજો, નહીં આવી શકીએ",
    justMe: "ફક્ત હું",
    nGuests: "{n} મહેમાનો",
    functionsLabel: "ઉપસ્થિત",
    button: "RSVP મોકલો",
    thanksYes: "{city} માં આપની સાથે ઉજવણી કરવા અમે આતુર છીએ.",
    thanksNo: "જણાવવા બદલ આભાર — આપ અમારા હૃદયમાં રહેશો.",
    thankYouName: "આભાર, {name}!",
    missYouName: "અમને આપની યાદ આવશે, {name}.",
    finaleKicker: "ત્યાં સુધી",
    finaleLine: "અમને હૃદયમાં રાખજો.",
    dockRsvp: "RSVP",
    dockEvents: "પ્રસંગો",
    dockMusic: "સંગીત",
    quickActions: "ઝડપી ક્રિયાઓ",
    playMusic: "સંગીત વગાડો",
    share: "શેર કરો",
    calendarReady: "કૅલેન્ડર ફાઇલ તૈયાર",
    linkCopied: "લિંક કૉપિ થઈ",
    audioUnsupported: "ઑડિયો સપોર્ટેડ નથી",
    styleSuffix: "{name} શૈલી",
    tryStyle: "શૈલી અજમાવો",
  },
  hi: {
    gateKicker: "परिवारों के साथ",
    gateButton: "हमारे विवाह में प्रवेश करें",
    gateHint: "आवाज़ के साथ बेहतर · कभी भी ♪ टैप करें",
    heroKicker: "हम शादी कर रहे हैं",
    heroCue: "स्क्रॉल करें",
    storyKicker: "हमारी कहानी",
    storyTitle: "दो लोग।",
    storyTitleEm: "एक सुंदर शुरुआत।",
    countdownKicker: "हर पल गिनते हुए",
    countdownTitle: "“हमेशा” कहने तक",
    scratchHint: "सुनहरी परत खुरचें",
    scratchReveal: "खुरच नहीं पा रहे? तारीख दिखाएँ",
    scratchAria: "शादी की तारीख देखने के लिए खुरचें",
    onwards: "से",
    eventsKicker: "समारोह",
    eventsTitle: "खुशियों के",
    eventsTitleEm: "{n} दिन",
    directions: "रास्ता देखें →",
    addToCalendar: "कैलेंडर में जोड़ें +",
    familiesKicker: "हमारे अपने",
    familiesTitle: "आशीर्वाद सहित",
    familiesTitleEm: "हमारे परिवार",
    groomFamily: "वर पक्ष",
    brideFamily: "वधू पक्ष",
    galleryKicker: "गैलरी",
    galleryTitle: "यादगार पल",
    galleryTitleEm: "अब तक के",
    galleryHint: "बड़ा देखने के लिए फ़ोटो पर टैप करें",
    photo: "फ़ोटो",
    closeViewer: "बंद करें",
    prevPhoto: "पिछली फ़ोटो",
    nextPhoto: "अगली फ़ोटो",
    venueKicker: "स्थान",
    venueTitle: "हम तक",
    venueTitleEm: "पहुँचने का रास्ता",
    mapButton: "📍 नक्शा खोलने के लिए टैप करें",
    mapTitle: "स्थल का नक्शा",
    getDirections: "रास्ता देखें",
    travelKicker: "यात्रा और ठहराव",
    travelTitle: "यहाँ",
    travelTitleEm: "कैसे पहुँचें",
    rsvpKicker: "RSVP",
    rsvpTitle: "क्या आप",
    rsvpTitleEm: "आएँगे?",
    rsvpRespondBy: "कृपया बताएँ:",
    yes: "हाँ ❤️",
    no: "क्षमा करें, नहीं आ पाएँगे",
    justMe: "सिर्फ़ मैं",
    nGuests: "{n} मेहमान",
    functionsLabel: "उपस्थित",
    button: "RSVP भेजें",
    thanksYes: "{city} में आपके साथ जश्न मनाने को हम उत्सुक हैं।",
    thanksNo: "बताने के लिए धन्यवाद — आप हमारे दिल में रहेंगे।",
    thankYouName: "धन्यवाद, {name}!",
    missYouName: "हमें आपकी याद आएगी, {name}।",
    finaleKicker: "तब तक",
    finaleLine: "हमें अपने दिल में रखिए।",
    dockRsvp: "RSVP",
    dockEvents: "समारोह",
    dockMusic: "संगीत",
    quickActions: "त्वरित क्रियाएँ",
    playMusic: "संगीत चलाएँ",
    share: "साझा करें",
    calendarReady: "कैलेंडर फ़ाइल तैयार",
    linkCopied: "लिंक कॉपी हुआ",
    audioUnsupported: "ऑडियो समर्थित नहीं है",
    styleSuffix: "{name} शैली",
    tryStyle: "शैली आज़माएँ",
  },
};

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Five" in English up to ten (as in the original "Five days of joy"), digits otherwise and in other languages. */
export function eventsCount(n: number, locale: SiteLocale): string {
  return locale === "en" && n >= 1 && n <= 10 ? NUMBER_WORDS[n] : String(n);
}

const IST = "Asia/Kolkata";
const fmt = (locale: SiteLocale, o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: IST }).format(d);

/** "14 · December · 2026" */
export function dateText(ymd: string, locale: SiteLocale): string {
  const d = new Date(`${ymd}T12:00:00+05:30`);
  return [fmt(locale, { day: "numeric" }, d), fmt(locale, { month: "long" }, d), fmt(locale, { year: "numeric" }, d)].join(" · ");
}

/** "14 · 12 · 2026" */
export function dateShort(ymd: string): string {
  const [y, m, d] = ymd.split("-");
  return `${d} · ${m} · ${y}`;
}

/** "Sat · 12 Dec" and "11:00 AM" in IST. */
export function eventWhen(iso: string, locale: SiteLocale): { day: string; time: string } {
  const d = new Date(iso);
  return {
    day: `${fmt(locale, { weekday: "short" }, d)} · ${fmt(locale, { day: "numeric" }, d)} ${fmt(locale, { month: "short" }, d)}`,
    time: fmt(locale, { hour: "numeric", minute: "2-digit", hour12: true }, d).toUpperCase(),
  };
}

/** "7 PM onwards" / "7:30 PM onwards": the start time of the main celebration for the scratch card. */
export function onwardsTime(iso: string, locale: SiteLocale, word: string): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const minute = get("minute");
  const time = locale === "en" ? `${get("hour")}${minute === "00" ? "" : ":" + minute} ${get("dayPeriod").toUpperCase()}` : fmt(locale, { hour: "numeric", minute: "2-digit", hour12: true }, d).toUpperCase();
  return `${time} ${word}`;
}

/** The moment the countdown runs to: the wedding ceremony if there is one, else midnight on the wedding date. */
export function weddingMoment(data: Pick<WeddingData, "events" | "date">): string | null {
  const ceremony = data.events.find((e) => e.kind === "ceremony" && e.startsAt)?.startsAt;
  if (ceremony) return ceremony;
  return data.date ? `${data.date}T00:00:00+05:30` : null;
}

export function initial(name: string): string {
  return (Array.from(name.trim())[0] ?? "").toUpperCase();
}
