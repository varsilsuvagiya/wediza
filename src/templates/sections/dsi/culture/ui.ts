import type { SiteLocale } from "../../../engine/types";

/** The words a regional ("culture") template writes itself: headings, kickers and the opening texts. */
export type CultureCopy = {
  gateKicker: string;
  gateLine: string;
  gateHint: string;
  gateSkip: string;
  gateButton: string;
  gateDone: string;
  heroKicker: string;
  heroJoiner: string;
  heroCue: string;
  storyKicker: string;
  storyTitle: string;
  storyTitleEm: string;
  countdownKicker: string;
  countdownTitle: string;
  scratchHint: string;
  eventsKicker: string;
  /** "{n}" is replaced by the number of celebrations ("Five days of"). */
  eventsTitle: string;
  eventsTitleEm: string;
  familiesKicker: string;
  familiesTitle: string;
  familiesTitleEm: string;
  groomFamily: string;
  brideFamily: string;
  galleryKicker: string;
  galleryTitle: string;
  galleryTitleEm: string;
  galleryHint: string;
  venueKicker: string;
  venueTitle: string;
  venueTitleEm: string;
  mapButton: string;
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
  functionsLabel: string;
  messageLabel: string;
  button: string;
  /** "{name}" is replaced by the guest's first name. */
  thanksYes: string;
  thanksNo: string;
  finaleKicker: string;
  finaleLine: string;
};

/** Labels every culture template shows the same way. */
export type CultureUi = {
  directions: string;
  addToCalendar: string;
  calendarReady: string;
  justMe: string;
  nGuests: string;
  thankYou: string;
  missYou: string;
  scratchReveal: string;
  scratchAria: string;
  onwards: string;
  mapTitle: string;
  quickActions: string;
  dockRsvp: string;
  dockEvents: string;
  dockMusic: string;
  playMusic: string;
  share: string;
  linkCopied: string;
  audioUnsupported: string;
  skipAria: string;
};

export const cultureUi: Record<SiteLocale, CultureUi> = {
  en: {
    directions: "Directions →",
    addToCalendar: "Add to calendar +",
    calendarReady: "Calendar file ready",
    justMe: "Just me",
    nGuests: "{n} guests",
    thankYou: "Thank you, {name}!",
    missYou: "We'll miss you, {name}.",
    scratchReveal: "Can't scratch? Show me the date",
    scratchAria: "Scratch to reveal the wedding date",
    onwards: "onwards",
    mapTitle: "Venue map",
    quickActions: "Quick actions",
    dockRsvp: "RSVP",
    dockEvents: "Events",
    dockMusic: "Music",
    playMusic: "Play music",
    share: "Share",
    linkCopied: "Link copied",
    audioUnsupported: "Audio not supported",
    skipAria: "Skip the opening",
  },
  gu: {
    directions: "રસ્તો જુઓ →",
    addToCalendar: "કૅલેન્ડરમાં ઉમેરો +",
    calendarReady: "કૅલેન્ડર ફાઇલ તૈયાર",
    justMe: "ફક્ત હું",
    nGuests: "{n} મહેમાનો",
    thankYou: "આભાર, {name}!",
    missYou: "અમને આપની યાદ આવશે, {name}.",
    scratchReveal: "ઘસી શકતા નથી? તારીખ બતાવો",
    scratchAria: "લગ્નની તારીખ જોવા માટે ઘસો",
    onwards: "થી",
    mapTitle: "સ્થળનો નકશો",
    quickActions: "ઝડપી ક્રિયાઓ",
    dockRsvp: "RSVP",
    dockEvents: "પ્રસંગો",
    dockMusic: "સંગીત",
    playMusic: "સંગીત વગાડો",
    share: "શેર કરો",
    linkCopied: "લિંક કૉપિ થઈ",
    audioUnsupported: "ઑડિયો સપોર્ટેડ નથી",
    skipAria: "શરૂઆત છોડો",
  },
  hi: {
    directions: "रास्ता देखें →",
    addToCalendar: "कैलेंडर में जोड़ें +",
    calendarReady: "कैलेंडर फ़ाइल तैयार",
    justMe: "सिर्फ़ मैं",
    nGuests: "{n} मेहमान",
    thankYou: "धन्यवाद, {name}!",
    missYou: "हमें आपकी याद आएगी, {name}।",
    scratchReveal: "खुरच नहीं पा रहे? तारीख दिखाएँ",
    scratchAria: "शादी की तारीख देखने के लिए खुरचें",
    onwards: "से",
    mapTitle: "स्थल का नक्शा",
    quickActions: "त्वरित क्रियाएँ",
    dockRsvp: "RSVP",
    dockEvents: "समारोह",
    dockMusic: "संगीत",
    playMusic: "संगीत चलाएँ",
    share: "साझा करें",
    linkCopied: "लिंक कॉपी हुआ",
    audioUnsupported: "ऑडियो समर्थित नहीं है",
    skipAria: "शुरुआत छोड़ें",
  },
};
