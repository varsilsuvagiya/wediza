import type { SiteLocale } from "../../engine/types";

type GlasshouseStrings = {
  invited: string;
  ourStory: string;
  growing: string;
  milestone: string;
  celebrations: string;
  findUs: string;
  memories: string;
  untilForever: string;
  heartsGrow: string;
  finalGarden: string;
  brideFamily: string;
  groomFamily: string;
  dressCode: string;
  time: string;
  venue: string;
  date: string;
  programme: string;
  openMaps: string;
};

/** Labels only Garden Romance uses (the shared SiteStrings cover everything else). */
export const glasshouseStrings: Record<SiteLocale, GlasshouseStrings> = {
  en: {
    invited: "Join us in the glasshouse",
    ourStory: "Our Story, Naturally",
    growing: "The Growing Story",
    milestone: "Stepping stone",
    celebrations: "Garden Celebrations",
    findUs: "Where we gather",
    memories: "Memories in Green",
    untilForever: "Until the doors open",
    heartsGrow: "Where two hearts grow together",
    finalGarden: "The Final Garden",
    brideFamily: "The bride's parents",
    groomFamily: "The groom's parents",
    dressCode: "Dress code",
    time: "Time",
    venue: "Venue",
    date: "Date",
    programme: "Programme",
    openMaps: "Get directions",
  },
  gu: {
    invited: "કાચના બાગમાં આપનું સ્વાગત છે",
    ourStory: "અમારી સહજ વાર્તા",
    growing: "ખીલતી વાર્તા",
    milestone: "પગથિયું",
    celebrations: "બાગની ઉજવણીઓ",
    findUs: "મિલન સ્થળ",
    memories: "હરિયાળી યાદો",
    untilForever: "દ્વાર ખૂલે ત્યાં સુધી",
    heartsGrow: "જ્યાં બે હૃદય સાથે ખીલે છે",
    finalGarden: "અંતિમ બાગ",
    brideFamily: "કન્યાના માતા-પિતા",
    groomFamily: "વરના માતા-પિતા",
    dressCode: "પહેરવેશ",
    time: "સમય",
    venue: "સ્થળ",
    date: "તારીખ",
    programme: "કાર્યક્રમ",
    openMaps: "રસ્તો જુઓ",
  },
  hi: {
    invited: "काँच के बाग़ में आपका स्वागत है",
    ourStory: "हमारी सहज कहानी",
    growing: "पनपती कहानी",
    milestone: "पड़ाव",
    celebrations: "बाग़ के उत्सव",
    findUs: "मिलन स्थल",
    memories: "हरियाली की यादें",
    untilForever: "द्वार खुलने तक",
    heartsGrow: "जहाँ दो दिल साथ पनपते हैं",
    finalGarden: "अंतिम बाग़",
    brideFamily: "वधू के माता-पिता",
    groomFamily: "वर के माता-पिता",
    dressCode: "वेशभूषा",
    time: "समय",
    venue: "स्थल",
    date: "तारीख",
    programme: "कार्यक्रम",
    openMaps: "रास्ता देखें",
  },
};

/** First visible character of a name (for initials). */
export const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** "2027-01-23" → "23 · 01 · 2027" (decorative; pair with the long date as accessible text). */
export const dotDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]} · ${m[2]} · ${m[1]}` : iso;
};
