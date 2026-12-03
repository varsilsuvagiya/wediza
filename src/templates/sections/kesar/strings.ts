import type { SiteLocale } from "../../engine/types";

type KesarStrings = {
  youreInvited: string;
  tapEnvelope: string;
  open: string;
  ganesh: string;
  inviteLine: string;
  sonOf: string;
  daughterOf: string;
  with: string;
  eventsTitle: string;
  date: string;
  time: string;
  venue: string;
  awaitingTitle: string;
  awaitingText: string;
  withLove: string;
  families: string;
  graciousPresence: string;
  venueKicker: string;
  whereWeCelebrate: string;
  scratch: string;
};

/** Labels only Kesar uses (the shared SiteStrings cover everything else). */
export const kesarStrings: Record<SiteLocale, KesarStrings> = {
  en: {
    youreInvited: "You're Invited",
    tapEnvelope: "Tap the envelope to open your invitation",
    open: "Open invitation",
    ganesh: "‖ Shree Ganeshaya Namah ‖",
    inviteLine: "We cordially invite you to witness the beginning of our forever and celebrate the wedding ceremony of",
    sonOf: "S/o",
    daughterOf: "D/o",
    with: "with",
    eventsTitle: "Events Schedule",
    date: "Date",
    time: "Time",
    venue: "Venue",
    awaitingTitle: "Awaiting Your Noble Presence",
    awaitingText: "Because meeting two souls requires twice the fun — and you!",
    withLove: "With love",
    families: "The Families",
    graciousPresence: "Awaiting your gracious presence",
    venueKicker: "Venue",
    whereWeCelebrate: "Where We Celebrate",
    scratch: "✦  Scratch to reveal  ✦",
  },
  gu: {
    youreInvited: "આપને આમંત્રણ છે",
    tapEnvelope: "આમંત્રણ ખોલવા પરબીડિયા પર ટૅપ કરો",
    open: "આમંત્રણ ખોલો",
    ganesh: "‖ શ્રી ગણેશાય નમઃ ‖",
    inviteLine: "અમારા નવા જીવનની શરૂઆતના સાક્ષી બનવા અને શુભ લગ્નોત્સવમાં પધારવા આપને ભાવભર્યું આમંત્રણ",
    sonOf: "સુપુત્ર",
    daughterOf: "સુપુત્રી",
    with: "સંગ",
    eventsTitle: "શુભ પ્રસંગો",
    date: "તારીખ",
    time: "સમય",
    venue: "સ્થળ",
    awaitingTitle: "આપની પધરામણીની પ્રતીક્ષા",
    awaitingText: "બે આત્માઓના મિલનમાં બમણો આનંદ — અને આપની હાજરી!",
    withLove: "સ્નેહ સહ",
    families: "પરિવારજનો",
    graciousPresence: "આપની પધરામણીની પ્રતીક્ષામાં",
    venueKicker: "સ્થળ",
    whereWeCelebrate: "જ્યાં ઉજવણી થશે",
    scratch: "✦  ઘસીને જુઓ  ✦",
  },
  hi: {
    youreInvited: "आप आमंत्रित हैं",
    tapEnvelope: "निमंत्रण खोलने के लिए लिफ़ाफ़े पर टैप करें",
    open: "निमंत्रण खोलें",
    ganesh: "‖ श्री गणेशाय नमः ‖",
    inviteLine: "हमारे नए जीवन की शुरुआत के साक्षी बनने और शुभ विवाह समारोह में पधारने हेतु आपको सादर आमंत्रण",
    sonOf: "सुपुत्र",
    daughterOf: "सुपुत्री",
    with: "संग",
    eventsTitle: "शुभ कार्यक्रम",
    date: "तिथि",
    time: "समय",
    venue: "स्थल",
    awaitingTitle: "आपके आगमन की प्रतीक्षा",
    awaitingText: "दो आत्माओं के मिलन में दोगुना आनंद — और आपकी उपस्थिति!",
    withLove: "स्नेह सहित",
    families: "परिवारजन",
    graciousPresence: "आपके शुभ आगमन की प्रतीक्षा में",
    venueKicker: "स्थल",
    whereWeCelebrate: "जहाँ उत्सव होगा",
    scratch: "✦  घिसकर देखें  ✦",
  },
};

export const initial = (s: string) => {
  const t = s.trim();
  if (!t) return "";
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(t)][0]?.segment ?? "";
  }
  return Array.from(t)[0] ?? "";
};

/** Which illustrated scene (background + couple) an event gets. */
export type EventArt = "sangeet" | "gavdev" | "haldi" | "sapthapadi" | "varmala";
export function eventArt(kind: string): EventArt {
  if (kind === "haldi") return "haldi";
  if (kind === "sangeet" || kind === "garba" || kind === "mehndi") return "sangeet";
  if (kind === "ceremony") return "sapthapadi";
  if (kind === "reception") return "varmala";
  return "gavdev";
}

/** "FRI · December 11, 2026" and "08:00 PM" in IST. */
export function eventWhen(iso: string, locale: SiteLocale) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: "Asia/Kolkata" }).format(d);
  const wd = f({ weekday: "short" });
  const date = locale === "en" ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Kolkata" }).format(d) : f({ day: "numeric", month: "long", year: "numeric" });
  return { date: `${locale === "en" ? wd.toUpperCase() : wd} · ${date}`, time: f({ hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase() };
}

/** "13th December 2026" (English ordinal; other languages use the plain long date). */
export function ordinalDate(ymd: string, locale: SiteLocale) {
  const d = new Date(`${ymd}T12:00:00+05:30`);
  if (locale !== "en") return new Intl.DateTimeFormat(`${locale}-IN`, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(d);
  const day = Number(ymd.slice(8, 10));
  const suf = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return `${day}${suf} ${new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(d)}`;
}
