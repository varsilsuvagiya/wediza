import { isBabycard } from "./sections/babycard/keys";
import { sampleBabyShower } from "./sections/babycard/sample";
import { isBirthcard } from "./sections/birthcard/keys";
import { sampleBirthFor } from "./sections/birthcard/sample";
import { isBizcard } from "./sections/bizcard/keys";
import { sampleBusinessFor } from "./sections/bizcard/sample";
import { isEcard } from "./sections/ecard/keys";
import { sampleEngagement } from "./sections/ecard/sample";
import type { WeddingData } from "./engine/types";
import { ritualPresets } from "@/features/site/rituals";
import { kankotriContentOf } from "./kankotri/traditional/content";

/**
 * Sample wedding used for template previews and the design gallery.
 * Clearly fictional; contains no real people's data.
 */
export const sampleWedding: WeddingData = {
  bride: {
    name: { en: "Kavya", gu: "કાવ્યા", hi: "काव्या" },
    parents: { en: "Smt. Nisha & Shri Rajesh Patel", gu: "શ્રીમતી નિશાબેન અને શ્રી રાજેશભાઈ પટેલ", hi: "श्रीमती निशा एवं श्री राजेश पटेल" },
    bio: { en: "Architect, chai loyalist, collector of old film songs.", gu: "આર્કિટેક્ટ, ચાની શોખીન, જૂનાં ફિલ્મી ગીતોની ચાહક.", hi: "आर्किटेक्ट, चाय की शौकीन, पुराने फ़िल्मी गानों की दीवानी।" },
  },
  groom: {
    name: { en: "Dhruv", gu: "ધ્રુવ", hi: "ध्रुव" },
    parents: { en: "Smt. Hema & Shri Mahesh Shah", gu: "શ્રીમતી હેમાબેન અને શ્રી મહેશભાઈ શાહ", hi: "श्रीमती हेमा एवं श्री महेश शाह" },
    bio: { en: "Engineer by day, garba enthusiast by night.", gu: "દિવસે એન્જિનિયર, રાત્રે ગરબાના રસિયા.", hi: "दिन में इंजीनियर, रात में गरबा के दीवाने।" },
  },
  date: "2027-01-23",
  city: { en: "Vadodara", gu: "વડોદરા", hi: "वडोदरा" },
  heroImage: null,
  welcome: {
    en: "With joy in our hearts and the blessings of our elders, we invite you to celebrate the beginning of our forever.",
    gu: "હૃદયમાં આનંદ અને વડીલોના આશીર્વાદ સાથે, અમારા નવા જીવનની શરૂઆતની ઉજવણીમાં આપને આમંત્રણ.",
    hi: "दिल में खुशी और बड़ों के आशीर्वाद के साथ, हमारे नए जीवन की शुरुआत के उत्सव में आपको आमंत्रण।",
  },
  story: {
    en: "We met at a friend's Navratri in 2019 and argued about the best dandiya steps all night. Five years, two cities and countless cups of chai later, we are making it official.",
    gu: "2019 માં મિત્રની નવરાત્રીમાં મળ્યાં અને આખી રાત શ્રેષ્ઠ દાંડિયાના સ્ટેપ વિશે દલીલ કરી. પાંચ વર્ષ, બે શહેર અને અગણિત ચા પછી, હવે સાથે જીવન શરૂ કરીએ છીએ.",
    hi: "2019 में एक दोस्त की नवरात्रि में मिले और पूरी रात डांडिया के सबसे अच्छे स्टेप पर बहस की। पाँच साल, दो शहर और अनगिनत चाय के बाद, अब हम साथ जीवन शुरू कर रहे हैं।",
  },
  invitation: {
    en: "Shri Rajesh Patel and family request the honour of your presence at the wedding of their daughter Kavya with Dhruv, son of Shri Mahesh Shah.",
    gu: "શ્રી રાજેશભાઈ પટેલ પરિવાર આપને સહકુટુંબ અમારી સુપુત્રી ચિ. કાવ્યાના શુભ લગ્ન ચિ. ધ્રુવ (સુપુત્ર શ્રી મહેશભાઈ શાહ) સાથે પ્રસંગે પધારવા ભાવભર્યું આમંત્રણ પાઠવે છે.",
    hi: "श्री राजेश पटेल परिवार आपको सपरिवार हमारी सुपुत्री काव्या के शुभ विवाह ध्रुव (सुपुत्र श्री महेश शाह) के साथ अवसर पर पधारने हेतु सादर आमंत्रित करता है।",
  },
  blessing: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
  events: [
    { id: "e1", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-01-21T10:00:00+05:30", endsAt: "2027-01-21T14:00:00+05:30", venue: "Patel Residence", address: "Alkapuri, Vadodara", mapsUrl: "https://maps.google.com/?q=Alkapuri+Vadodara", dressCode: "Shades of green", description: { en: "Mehndi ka rang gehra ho, aur pyaar usse bhi gehra." } },
    { id: "e2", tagline: { en: "The night before the haldi" }, program: [{ time: "8:00 PM", title: { en: "Aarti and the first garba" } }, { time: "9:00 PM", title: { en: "Dinner" } }, { time: "10:00 PM onward", title: { en: "Dandiya till late" } }], colors: [{ name: "Peacock", hex: "#0f6e66" }, { name: "Rani pink", hex: "#c2185b" }, { name: "Marigold", hex: "#f39c12" }], kind: "garba", name: { en: "Garba Night", gu: "ગરબા", hi: "गरबा" }, startsAt: "2027-01-21T20:00:00+05:30", endsAt: "2027-01-21T23:30:00+05:30", venue: "Shree Party Plot", address: "Gotri Road, Vadodara", mapsUrl: "https://maps.google.com/?q=Gotri+Road+Vadodara", dressCode: "Chaniya choli & kediyu", description: { en: "Dandiya ki taal pe, aaj poora parivar saath naache!" } },
    { id: "e3", kind: "haldi", name: { en: "Haldi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2027-01-22T09:00:00+05:30", endsAt: "2027-01-22T12:00:00+05:30", venue: "Patel Residence", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "Yellow", description: { en: "Thodi si haldi, dher saari hansi." } },
    { id: "e4", tagline: { en: "The auspicious hour" }, program: [{ time: "6:30 PM", title: { en: "Jaan arrives and the welcome" } }, { time: "7:15 PM", title: { en: "Hasta melap and pheras" } }, { time: "8:30 PM onward", title: { en: "Dinner with both families" } }], colors: [{ name: "Ivory", hex: "#f3ead8" }, { name: "Gold", hex: "#c9a14a" }, { name: "Kesar", hex: "#e8742a" }], kind: "ceremony", name: { en: "Wedding Ceremony", gu: "લગ્નવિધિ", hi: "विवाह संस्कार" }, startsAt: "2027-01-23T18:30:00+05:30", endsAt: null, venue: "Laxmi Vilas Gardens", address: "Nehru Marg, Vadodara", mapsUrl: "https://maps.google.com/?q=Laxmi+Vilas+Palace+Vadodara", dressCode: "Traditional", description: { en: "Saat phere, saat vachan, ek nayi kahani." } },
    { id: "e5", tagline: { en: "An evening with everyone" }, colors: [{ name: "Midnight", hex: "#1f2a44" }, { name: "Champagne", hex: "#e6d3a7" }], kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-01-24T19:30:00+05:30", endsAt: "2027-01-24T23:00:00+05:30", venue: "The Grand Ballroom", address: "Race Course Circle, Vadodara", mapsUrl: "https://maps.google.com/?q=Race+Course+Circle+Vadodara", dressCode: "Indo-western", description: { en: "Ek shaam, dher saari duaon ke naam." } },
  ],
  venue: { name: "Laxmi Vilas Gardens", address: "Nehru Marg, Vadodara, Gujarat", mapsUrl: "https://maps.google.com/?q=Laxmi+Vilas+Palace+Vadodara" },
  gallery: [],
  families: [
    { title: { en: "Patel family", gu: "પટેલ પરિવાર", hi: "पटेल परिवार" }, members: ["Ba & Bapuji", "Nisha & Rajesh Patel", "Riya & Karan"] },
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Dadi & Dada", "Hema & Mahesh Shah", "Isha"] },
  ],
  contacts: [
    { name: "Karan Patel", phone: "+919800000001", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Isha Shah", phone: "+919800000002", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-10" },
  hashtag: "#DhruvKiKavya",
  storyMilestones: [
    { label: { en: "Navratri 2019 · Vadodara" }, title: { en: "Where we first met" }, text: { en: "A friend's garba, one borrowed dandiya, and an argument about the right steps that lasted all night." }, photos: [] },
    { label: { en: "Ahmedabad & Pune" }, title: { en: "Two cities, one story" }, text: { en: "Work took Kavya to Pune: four years of night buses, long calls and weekends that were never long enough." }, photos: [] },
    { label: { en: "Diwali 2025" }, title: { en: "A promise by the diyas" }, text: { en: "On the terrace at home, between rangoli and fireworks, Dhruv asked. Kavya said yes before he finished." }, photos: [] },
  ],
  rituals: ["ganesh_sthapana", "mameru", "hasta_melap", "mangal_phera", "saptapadi"].map((k) => ({ title: ritualPresets[k].title, native: ritualPresets[k].native, text: ritualPresets[k].text })),
  travel: [
    { icon: "plane", title: { en: "Flying in" }, text: { en: "Vadodara Airport (BDQ) is 20 minutes from the venues. Ahmedabad airport is a two-hour drive." } },
    { icon: "hotel", title: { en: "Where to stay" }, text: { en: "We have rooms held near Alkapuri. Mention it in your RSVP and we will book one for you." } },
    { icon: "weather", title: { en: "January in Vadodara" }, text: { en: "Warm days and cool evenings: bring a light shawl for the garba night." } },
  ],
  blessedBy: { en: "With the blessings of Lord Krishna\nand Kuldevi Ambe Maa", gu: "શ્રી કૃષ્ણ અને કુળદેવી અંબે માના આશીર્વાદથી", hi: "श्री कृष्ण और कुलदेवी अंबे माँ के आशीर्वाद से" },
  grandparents: { en: "Late Shri Ramesh Patel\n& Smt. Kanta Patel", gu: "સ્વ. શ્રી રમેશભાઈ પટેલ\nઅને શ્રીમતી કાંતાબેન પટેલ", hi: "स्व. श्री रमेश पटेल\nएवं श्रीमती कांता पटेल" },
  closing: { en: "Your love, blessings and presence will make our celebration complete. We cannot wait to celebrate with you!", gu: "આપનો સ્નેહ, આશીર્વાદ અને હાજરી જ અમારી ઉજવણીને પૂર્ણ કરશે. આપની રાહ જોઈએ છીએ!", hi: "आपका स्नेह, आशीर्वाद और उपस्थिति ही हमारे उत्सव को पूर्ण करेगी। आपकी प्रतीक्षा है!" },
};

/** Original content captured with the Andaaz housewarming design, kept as its own editable sample. */
export const sampleAndaaz: WeddingData = {
  ...sampleWedding,
  // Muslim design: the traditional kankotri opens with Bismillah and prints no deity.
  kankotri: kankotriContentOf({"invocations":[{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"}],"invitation":{"invocation":{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"},"lead":{"en":"With the grace and blessings of Allah, we joyfully announce the wedding of our beloved daughter","gu":"અલ્લાહ તઆલાની રહેમત અને કરમથી, સહર્ષ ખુશાલી સાથ જણાવવાનું કે અમારી લાડલી સુપુત્રી","hi":"अल्लाह तआला की रहमत और करम से, सहर्ष सूचित करते हैं कि हमारी लाडली सुपुत्री"}},"events":{"invocation":{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"}},"family":{"invocation":{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"}},"deity":{"kind":"none"}}),
  bride: {
    ...sampleWedding.bride,
    name: { en: "Reena Begum" },
    parents: { en: "Jahir Uddin & family" },
    bio: {},
  },
  groom: {
    ...sampleWedding.groom,
    name: { en: "Jahir Uddin" },
    parents: { en: "Reena Begum" },
    bio: {},
  },
  date: "2026-07-13",
  city: { en: "Srigouri, Assam" },
  welcome: {
    en: "With the blessings of Almighty Allah,\nWe joyfully invite you to celebrate the",
  },
  invitation: {
    en: "Please join us for prayers and feast as we step into our new home and begin this beautiful new chapter together.",
  },
  blessing: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ\nIN THE NAME OF ALLAH, THE MOST GRACIOUS, THE MOST MERCIFUL",
  events: [
    {
      id: "housewarming",
      kind: "ceremony",
      name: { en: "House Warming" },
      startsAt: "2026-07-13T14:00:00+05:30",
      endsAt: null,
      venue: "Our New Residence",
      address: "Srigouri, Ruposhibari Road, Assam",
      mapsUrl: "https://maps.google.com/?q=Srigouri+Ruposhibari+Road+Assam",
      dressCode: null,
      description: { en: "Join us as we celebrate our new home" },
      tagline: { en: "of our new residence" },
    },
  ],
  venue: {
    name: "Our New Residence",
    address: "Srigouri, Ruposhibari Road, Assam",
    mapsUrl: "https://maps.google.com/?q=Srigouri+Ruposhibari+Road+Assam",
  },
  families: [
    {
      title: { en: "Mr. Jahir Uddin & Family" },
      members: [
        "Jahir Uddin|Host",
        "Reena Begum|Co-host",
        "Jahangir Alam|Son",
        "Md. Minhazul Alam|Son",
        "Ruksana Alam|Daughter",
      ],
    },
  ],
  gallery: [],
  contacts: [],
  music: null,
  closing: { en: "" },
  storyMilestones: [],
  rituals: [],
  travel: [],
};

/**
 * Content of the Royal Palace demo (Arjun & Meera, Udaipur), kept as its own sample so the public demo reads like the original design.
 * Clearly fictional. The first family is the groom's side.
 */
export const samplePalace: WeddingData = {
  ...sampleWedding,
  bride: { name: { en: "Meera", gu: "મીરા", hi: "मीरा" } },
  groom: { name: { en: "Arjun", gu: "અર્જુન", hi: "अर्जुन" } },
  date: "2026-12-14",
  city: { en: "Udaipur, Rajasthan", gu: "ઉદયપુર, રાજસ્થાન", hi: "उदयपुर, राजस्थान" },
  heroImage: null,
  story: {
    en: "A borrowed umbrella at a Jaipur book fair. Six years, two cities and one very nervous proposal by Lake Pichola later — we're finally making it official.",
  },
  storyMilestones: [
    { label: { en: "2020" }, title: { en: "The umbrella" }, text: { en: "Jaipur Literature Festival, in the rain." }, photos: [] },
    { label: { en: "2023" }, title: { en: "The long distance" }, text: { en: "Bengaluru ↔ Pune, and a lot of train tickets." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The yes" }, text: { en: "Sunset, a boat and a ring that almost fell in." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "haldi", name: { en: "Haldi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2026-12-12T11:00:00+05:30", endsAt: "2026-12-12T14:00:00+05:30", venue: "The Haveli Lawns", address: "Lake Pichola, Udaipur", mapsUrl: null, dressCode: "Wear yellow", description: { en: "Turmeric, marigolds and a lot of laughter." } },
    { id: "e2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2026-12-13T16:00:00+05:30", endsAt: "2026-12-13T19:00:00+05:30", venue: "The Zenana Courtyard", address: "Lake Pichola, Udaipur", mapsUrl: null, dressCode: "Greens & pastels", description: { en: "Henna, chai and folk songs by the water." } },
    { id: "e3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, startsAt: "2026-12-13T20:00:00+05:30", endsAt: "2026-12-14T00:00:00+05:30", venue: "The Lantern Terrace", address: "Lake Pichola, Udaipur", mapsUrl: null, dressCode: "Dance-floor ready", description: { en: "Both families, one stage. Rehearsals optional." } },
    { id: "e4", kind: "ceremony", name: { en: "Wedding", gu: "લગ્ન", hi: "विवाह" }, startsAt: "2026-12-14T19:00:00+05:30", endsAt: "2026-12-14T23:00:00+05:30", venue: "The Haveli Courtyard", address: "Lake Pichola, Udaipur", mapsUrl: null, dressCode: "Traditional", description: { en: "Baraat at 7, pheras under the stars." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2026-12-15T19:30:00+05:30", endsAt: "2026-12-15T23:00:00+05:30", venue: "The Lakeside Pavilion", address: "Lake Pichola, Udaipur", mapsUrl: null, dressCode: "Evening formal", description: { en: "Dinner, toasts and one last dance." } },
  ],
  venue: { name: "The Haveli Courtyard", address: "Lake Pichola, Udaipur, Rajasthan", mapsUrl: null },
  families: [
    { title: { en: "The Rathores" }, members: ["Smt. Kavita & Shri Vikram Singh Rathore", "with Dadi Smt. Pushpa Rathore"] },
    { title: { en: "The Iyers" }, members: ["Smt. Lakshmi & Shri Raghav Iyer", "with Ammamma Smt. Kamala Iyer"] },
  ],
  blessedBy: { en: "“Two families, one table, a lifetime of Sunday lunches.”" },
  gallery: [
    { url: "/templates/palace/sample/1.webp", alt: "The first yes" },
    { url: "/templates/palace/sample/2.webp", alt: "Jaipur, our city" },
    { url: "/templates/palace/sample/3.webp", alt: "Mehendi evening" },
    { url: "/templates/palace/sample/4.webp", alt: "Forever begins" },
    { url: "/templates/palace/sample/5.webp", alt: "Just us" },
  ],
  travel: [
    { icon: "plane", title: { en: "By air" }, text: { en: "Maharana Pratap Airport (UDR) — about 40 minutes by car. Pickups arranged on request." } },
    { icon: "train", title: { en: "By train" }, text: { en: "Udaipur City station — about 15 minutes to the venue." } },
    { icon: "hotel", title: { en: "Where to stay" }, text: { en: "A block of rooms is held for family and friends. Share your arrival on the RSVP and we'll confirm yours." } },
    { icon: "weather", title: { en: "Good to know" }, text: { en: "December evenings get cool (around 12°C). A light shawl for the Wedding and Reception." } },
  ],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2026-11-15" },
};

/**
 * Content of the Garba Nights demo (Dhruv & Khushi, Ahmedabad), kept as its own sample so the public demo reads like the original design.
 * Clearly fictional. The first family is the groom's side.
 */
export const sampleGarba: WeddingData = {
  ...sampleWedding,
  bride: { name: { en: "Khushi", gu: "ખુશી", hi: "ख़ुशी" } },
  groom: { name: { en: "Dhruv", gu: "ધ્રુવ", hi: "ध्रुव" } },
  date: "2027-11-28",
  city: { en: "Ahmedabad, Gujarat", gu: "અમદાવાદ, ગુજરાત", hi: "अहमदाबाद, गुजरात" },
  heroImage: null,
  story: {
    en: "Navratri 2023, Ahmedabad, the third night. She was two steps ahead in the circle; he spent the rest of the nine nights trying to catch up — and has been happily doing that ever since.",
  },
  storyMilestones: [
    { label: { en: "2023" }, title: { en: "Night three" }, text: { en: "Same circle, opposite directions. Eventually, the same direction." }, photos: [] },
    { label: { en: "2025" }, title: { en: "Sunday dhokla" }, text: { en: "Her mother's kitchen. He passed the test." }, photos: [] },
    { label: { en: "2027" }, title: { en: "The yes" }, text: { en: "On the Riverfront, mid-garba season, with dandiya still in hand." }, photos: [] },
  ],
  circle: ["Meera masi", "Jignesh mama", "Ritu", "Parth", "Hetal ben", "Kunal", "Nisha", "Ba", "Dada", "Aarti", "Rohit", "Sneha"],
  events: [
    { id: "e1", kind: "ganesh", name: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, short: { en: "Ganesh", gu: "ગણેશ", hi: "गणेश" }, startsAt: "2027-11-24T09:00:00+05:30", endsAt: "2027-11-24T12:00:00+05:30", venue: "Khushi's home", address: "Satellite, Ahmedabad", mapsUrl: null, dressCode: "Traditional", description: { en: "We begin, as always, with Bappa's blessings." } },
    { id: "e2", kind: "mehndi", name: { en: "Mehndi & Pithi", gu: "મહેંદી અને પીઠી", hi: "मेहंदी और पीठी" }, short: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-11-25T11:00:00+05:30", endsAt: "2027-11-25T16:00:00+05:30", venue: "The Terrace", address: "Satellite, Ahmedabad", mapsUrl: null, dressCode: "Yellows & greens", description: { en: "Turmeric first, henna after, and undhiyu for everyone." } },
    { id: "e3", kind: "garba", name: { en: "Garba Night", gu: "ગરબા નાઇટ", hi: "गरबा नाइट" }, short: { en: "Garba", gu: "ગરબા", hi: "गरबा" }, startsAt: "2027-11-26T20:00:00+05:30", endsAt: "2027-11-27T00:30:00+05:30", venue: "Riverfront Grounds", address: "Sabarmati, Ahmedabad", mapsUrl: null, dressCode: "Chaniya choli & kediyu", description: { en: "Three hours of raas, one live dhol, zero excuses." } },
    { id: "e4", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્નવિધિ", hi: "लग्न विधि" }, short: { en: "Wedding", gu: "લગ્ન", hi: "विवाह" }, startsAt: "2027-11-28T19:30:00+05:30", endsAt: "2027-11-29T00:00:00+05:30", venue: "Shree Lawns", address: "S.G. Highway, Ahmedabad", mapsUrl: null, dressCode: "Traditional", description: { en: "Jaan at 7, mangal pheras under the mandap, dinner after." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-11-29T20:00:00+05:30", endsAt: "2027-11-30T00:00:00+05:30", venue: "The Grand Ballroom", address: "S.G. Highway, Ahmedabad", mapsUrl: null, dressCode: "Evening formal", description: { en: "Dinner, speeches and the last dance of the season." } },
  ],
  venue: { name: "Shree Lawns", address: "S.G. Highway, Ahmedabad", mapsUrl: null },
  families: [
    { title: { en: "The Shahs" }, members: ["Shri Bharat Shah & Smt. Falguni Shah", "with Ba, Smt. Kamla Shah"] },
    { title: { en: "The Patels" }, members: ["Shri Nitin Patel & Smt. Bhavna Patel", "with Ba, Smt. Savita Patel"] },
  ],
  blessedBy: { en: "“Be parivaar, ek taal — two families, one rhythm.”" },
  gallery: [
    { url: "/templates/garba/arch-lights.webp", alt: "Garba night" },
    { url: "/templates/garba/peacock-arch.webp", alt: "Pithi morning" },
    { url: "/templates/garba/fountain-court.webp", alt: "The riverfront" },
    { url: "/templates/garba/palace-garden.webp", alt: "Mehndi" },
  ],
  travel: [
    { icon: "plane", title: { en: "By air" }, text: { en: "Sardar Vallabhbhai Patel International (AMD) — about 35 minutes to S.G. Highway." } },
    { icon: "train", title: { en: "By train" }, text: { en: "Ahmedabad Junction (Kalupur) — about 30 minutes from the venue." } },
    { icon: "hotel", title: { en: "Where to stay" }, text: { en: "Rooms held on S.G. Highway for outstation guests. Mention it in your RSVP." } },
    { icon: "info", emoji: "👡", title: { en: "Good to know" }, text: { en: "Garba runs late and the ground is uneven — flat shoes will serve you better than heels." } },
  ],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-11-05" },
};

/**
 * Content of The Shaadi Times demo (Rohan & Ishita, Lucknow), kept as its own sample so the public demo reads like the original design.
 * Clearly fictional. The newspaper's side columns (market watch, interview, horoscope) are the template's own default copy.
 */
export const sampleTimes: WeddingData = {
  ...sampleWedding,
  bride: { name: { en: "Ishita", gu: "ઇશિતા", hi: "इशिता" } },
  groom: { name: { en: "Rohan", gu: "રોહન", hi: "रोहन" } },
  date: "2026-11-29",
  city: { en: "Lucknow", gu: "લખનઉ", hi: "लखनऊ" },
  heroImage: null,
  story: {
    en: "From an office canteen argument over the last samosa to a proposal on a Goa beach — our correspondent traces the romance of the year.",
  },
  storyMilestones: [
    { label: { en: "2018" }, title: { en: "Canteen clash" }, text: { en: "Two colleagues, one last samosa. Neither backed down; both went for chai instead." }, photos: [] },
    { label: { en: "2020" }, title: { en: "Lockdown letters" }, text: { en: "Video calls every night at 10. Neighbours on both sides confirm the laughing." }, photos: [] },
    { label: { en: "2023" }, title: { en: "Families meet" }, text: { en: "Two mothers, one table, zero awkward silences. Talks described as ‘very positive’." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The big day" }, text: { en: "The couple ties the knot this winter. Full coverage in this edition." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "haldi", name: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, tagline: { en: "Wanted: Haldi volunteers" }, startsAt: "2026-11-27T11:00:00+05:30", endsAt: "2026-11-27T14:00:00+05:30", venue: "The Verma Residence, Gomti Nagar", address: "Gomti Nagar, Lucknow", mapsUrl: null, dressCode: null, description: { en: "Yellow-clad persons required to apply turmeric generously. No experience needed. Old clothes strongly advised." } },
    { id: "e2", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, tagline: { en: "Notice: Mehendi" }, startsAt: "2026-11-27T17:00:00+05:30", endsAt: "2026-11-27T21:00:00+05:30", venue: "The Verma Residence", address: "Gomti Nagar, Lucknow", mapsUrl: null, dressCode: null, description: { en: "Artists booked. Hands required. Drying time approx. 2 hours; snacks will be hand-fed." } },
    { id: "e3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, tagline: { en: "Auditions: Sangeet Night" }, startsAt: "2026-11-28T20:00:00+05:30", endsAt: "2026-11-29T00:30:00+05:30", venue: "The Awadh Lawns", address: "Lucknow", mapsUrl: null, dressCode: null, description: { en: "All dance styles accepted, especially the bad ones. Family rivalry performances welcome." } },
    { id: "e4", kind: "ceremony", name: { en: "Wedding", gu: "લગ્ન", hi: "शादी" }, tagline: { en: "Public announcement: The Wedding" }, startsAt: "2026-11-29T19:00:00+05:30", endsAt: "2026-11-30T00:00:00+05:30", venue: "The Awadh Lawns", address: "Lucknow", mapsUrl: null, dressCode: null, description: { en: "The baraat assembles at 7 PM. Pheras at 9:30 PM. Dress: your absolute finest. Tears: permitted." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, tagline: { en: "For hire: Dance floor" }, startsAt: "2026-11-30T20:00:00+05:30", endsAt: "2026-11-30T23:30:00+05:30", venue: "The Kothi Banquets, Hazratganj", address: "Hazratganj, Lucknow", mapsUrl: null, dressCode: null, description: { en: "Lightly used. Available for one night only at the Reception. Dinner included." } },
  ],
  venue: null,
  families: [],
  gallery: [
    { url: "/templates/times/press-1.webp", alt: "Spotted: garden stroll" },
    { url: "/templates/times/press-2.webp", alt: "Exclusive: the ring" },
    { url: "/templates/times/press-3.webp", alt: "All smiles" },
    { url: "/templates/times/press-4.webp", alt: "Sources say: in love" },
    { url: "/templates/times/press-5.webp", alt: "Front row seats" },
    { url: "/templates/times/press-6.webp", alt: "The happy couple" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2026-11-15" },
  press: {
    moment: "2026-11-29T21:30:00+05:30",
    ticker: [
      { en: "BREAKING: ROHAN & ISHITA TO WED" },
      { en: "SENSEX OF LOVE HITS ALL-TIME HIGH" },
      { en: "MAMA JI CONFIRMS ARRIVAL FROM DUBAI" },
      { en: "CHAI PRICES STABLE" },
      { en: "DJ BOOKED, PLAYLIST UNDER NEGOTIATION" },
      { en: "BARAAT ROUTE ANNOUNCED — TRAFFIC POLICE ALERTED" },
      { en: "NANI APPROVES MENU (FINALLY)" },
    ],
    lead: {
      headline: { en: "It's official: Rohan & Ishita to tie the knot" },
      deck: { en: "Couple who met over the last plate of galouti kebabs announce wedding; both families “not surprised at all”" },
      byline: { en: "By our Special Correspondent (Ishita's younger brother) · Lucknow" },
      caption: { en: "The venue, photographed moments before the aunties arrived. (File photo)" },
      pullQuote: { en: "“We split it. Then we split the bill. Then we kept meeting to split things.”" },
      paragraphs: [
        { en: "LUCKNOW — In a development that shocked absolutely no one, Rohan Verma and Ishita Khanna have confirmed they will marry this winter, ending a four-year saga that began with a polite argument over who deserved the last plate of galouti kebabs in Aminabad." },
        { en: "“He said he was there first. I said I had been craving it since morning,” Ms Khanna told this newspaper. “We split it. Then we split the bill. Then we kept meeting to split things.” Mr Verma, reached for comment, said only: “She was right. She is usually right.”" },
        { en: "Sources close to the families confirm that the Verma and Khanna mothers had been “quietly coordinating” since the second date. A leaked WhatsApp group, titled “Operation Shaadi 🙏”, reportedly contains 14,000 messages and one very detailed spreadsheet." },
        { en: "Celebrations will run for four days across Lucknow. Readers are advised to consult the Classifieds on this page for timings, venues and dress codes, and to clear their calendars accordingly." },
      ],
    },
    weather: { headline: { en: "29 Nov · 18°C · Clear" }, text: { en: "Heavy showers of confetti expected after 9 PM. Light drizzle of happy tears throughout." } },
    funAds: [{ title: { en: "Lost: One heart" }, text: { en: "Last seen in Aminabad, 2022, near a plate of galouti kebabs. Found by: Ishita. Reward: a lifetime of chai." } }],
    puzzle: {
      solved: { en: "Puzzle champion! Show this at the Sangeet for an extra rasmalai." },
      words: [
        { answer: "LUCKNOW", scrambled: "WONKCUL", clue: { en: "Where the story began" } },
        { answer: "GALOUTI", scrambled: "TULOIGA", clue: { en: "Their first (shared) order" } },
        { answer: "SANGEET", scrambled: "GEASNET", clue: { en: "Where Chachu will embarrass everyone" } },
      ],
    },
    letters: [
      { text: { en: "Dear Editor, I have been ready for this wedding since 2023. My lehenga has been ready since 2024." }, by: "Pinky Khanna, Kanpur" },
      { text: { en: "Please ensure the DJ plays at least one song from the 90s. My knees and I are ready." }, by: "Verma Chacha, Gomti Nagar" },
    ],
  },
};

/**
 * Content of the Haveli Gramophone demo (Gauri & Abhimanyu, Jodhpur), kept as its own sample so the public demo reads like the original design.
 * Clearly fictional. The bride's name comes first and the first family is the bride's side.
 */
export const sampleHaveli: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Gauri", gu: "ગૌરી", hi: "गौरी" },
    parents: { en: "Mr. Mahendra & Mrs. Sushila Rathore" },
    photo: "/templates/haveli/couple/bride.webp",
    bio: { en: "A classical singer who still keeps her grandfather's records in a wooden trunk." },
  },
  groom: {
    name: { en: "Abhimanyu", gu: "અભિમન્યુ", hi: "अभिमन्यु" },
    parents: { en: "Mr. Ranveer & Mrs. Kamini Shekhawat" },
    photo: "/templates/haveli/couple/groom.webp",
    bio: { en: "An engineer who restores old gramophones on Sundays — and fixed hers first." },
  },
  brideFirst: true,
  date: "2027-03-06",
  city: { en: "Jodhpur, Rajasthan", gu: "જોધપુર, રાજસ્થાન", hi: "जोधपुर, राजस्थान" },
  heroImage: null,
  story: {
    en: "She found her grandfather's gramophone in the haveli storeroom, silent for forty years. Everyone said only one man in Jodhpur could fix it. He came for an hour, stayed for the first song — and came back every Sunday after, always with another old record.",
  },
  storyPhoto: "/templates/haveli/couple/6.webp",
  storyMilestones: [
    { label: { en: "2022" }, title: { en: "The gramophone" }, text: { en: "A broken spring, a dusty record, and an engineer who wouldn't give up on either." }, photos: [] },
    { label: { en: "2024" }, title: { en: "Every Sunday" }, text: { en: "A new record every week — by the end, they had a hundred and four." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The question" }, text: { en: "He played her their song, and the ring was tucked inside the record sleeve." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, short: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-03-03T16:00:00+05:30", endsAt: "2027-03-03T20:00:00+05:30", venue: "The Zenana Courtyard", address: "Rathore Haveli, Jodhpur", mapsUrl: null, dressCode: "Greens & golds", description: { en: "Henna, old songs on the gramophone and a lot of chai." } },
    { id: "e2", kind: "haldi", name: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, short: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, startsAt: "2027-03-04T10:00:00+05:30", endsAt: "2027-03-04T13:00:00+05:30", venue: "The Marigold Terrace", address: "Rathore Haveli, Jodhpur", mapsUrl: null, dressCode: "Yellow, of course", description: { en: "Wear something you don't mind getting haldi on." } },
    { id: "e3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, short: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, startsAt: "2027-03-04T19:30:00+05:30", endsAt: "2027-03-04T23:59:00+05:30", venue: "The Music Room", address: "Rathore Haveli, Jodhpur", mapsUrl: null, dressCode: "Old Bollywood glamour", description: { en: "Songs from the forties, fifties and sixties — come ready to sing." } },
    { id: "e4", kind: "ceremony", name: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, short: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, startsAt: "2027-03-06T19:00:00+05:30", endsAt: "2027-03-06T23:59:00+05:30", venue: "The Grand Courtyard", address: "Rathore Haveli, Jodhpur", mapsUrl: null, dressCode: "Traditional", description: { en: "Baraat at 7, pheras at 9, dinner under the chandeliers." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-03-07T20:00:00+05:30", endsAt: "2027-03-07T23:59:00+05:30", venue: "The Lamp-lit Lawns", address: "Rathore Haveli, Jodhpur", mapsUrl: null, dressCode: "Formal", description: { en: "Dinner, dancing and the haveli lit with a thousand lamps." } },
  ],
  venue: { name: "Rathore Haveli", address: "Old City, Jodhpur", mapsUrl: null },
  families: [
    { title: { en: "The Rathores" }, members: ["Mr. Mahendra & Mrs. Sushila Rathore", "Jodhpur"] },
    { title: { en: "The Shekhawats" }, members: ["Mr. Ranveer & Mrs. Kamini Shekhawat", "Jaipur"] },
  ],
  blessedBy: { en: "“Two families, one old song — playing on for generations.”" },
  gallery: [
    { url: "/templates/haveli/couple/1.webp", alt: "Just us" },
    { url: "/templates/haveli/couple/2.webp", alt: "The walk" },
    { url: "/templates/haveli/couple/3.webp", alt: "Sunset" },
    { url: "/templates/haveli/couple/4.webp", alt: "Closer" },
    { url: "/templates/haveli/couple/6.webp", alt: "Old streets" },
    { url: "/templates/haveli/couple/7.webp", alt: "Forever" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-02-15" },
};

export const sampleJannatBagh: WeddingData = {
  ...sampleWedding,
  // Muslim design: the traditional kankotri opens with Bismillah and prints no deity.
  kankotri: kankotriContentOf({"invocations":[{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"}],"invitation":{"invocation":{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"},"lead":{"en":"With the grace and blessings of Allah, we joyfully announce the wedding of our beloved daughter","gu":"અલ્લાહ તઆલાની રહેમત અને કરમથી, સહર્ષ ખુશાલી સાથ જણાવવાનું કે અમારી લાડલી સુપુત્રી","hi":"अल्लाह तआला की रहमत और करम से, सहर्ष सूचित करते हैं कि हमारी लाडली सुपुत्री"}},"events":{"invocation":{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"}},"family":{"invocation":{"en":"Bismillah ir-Rahman ir-Rahim","gu":"બિસ્મિલ્લાહિર રહમાનિર રહીમ","hi":"बिस्मिल्लाहिर रहमानिर रहीम"}},"deity":{"kind":"none"}}),
  bride: {
    name: { en: "Inaaya", gu: "ઇનાયા", hi: "इनाया" },
    parents: { en: "Mr. Javed & Mrs. Nazia Qureshi" },
    photo: "/templates/jannatbagh/couple/bride.webp",
    bio: { en: "A landscape architect who has never walked past a rose garden without stopping." },
  },
  groom: {
    name: { en: "Rehan", gu: "રેહાન", hi: "रेहान" },
    parents: { en: "Mr. Imtiaz & Mrs. Shabana Siddiqui" },
    photo: "/templates/jannatbagh/couple/groom.webp",
    bio: { en: "A poet at heart and an engineer by day, who writes her a couplet every morning." },
  },
  brideFirst: true,
  date: "2027-02-20",
  city: { en: "Agra, Uttar Pradesh", gu: "આગ્રા, ઉત્તર પ્રદેશ", hi: "आगरा, उत्तर प्रदेश" },
  heroImage: null,
  story: {
    en: "She was sketching the fountains of an old Mughal garden for a project; he was reading poetry on the bench beside them. When the wind took her drawing, he caught it — and wrote a couplet on the back before handing it over. She still has that page.",
  },
  storyPhoto: "/templates/jannatbagh/couple/2.webp",
  storyMilestones: [
    { label: { en: "2022" }, title: { en: "The garden" }, text: { en: "A flying sketch, a caught page and a couplet she never expected." }, photos: [] },
    { label: { en: "2024" }, title: { en: "A thousand lamps" }, text: { en: "A winter evening, the fountains lit, and a long walk that never ended." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The question" }, text: { en: "By the same fountain, with a rose in one hand and a ring in the other." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, short: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-02-17T16:00:00+05:30", endsAt: "2027-02-17T20:00:00+05:30", venue: "The Rose Courtyard", address: "Agra", mapsUrl: null, dressCode: "Green & gold", description: { en: "Henna, dholak songs and rose sherbet." } },
    { id: "e2", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, short: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, startsAt: "2027-02-18T19:30:00+05:30", endsAt: "2027-02-18T23:59:00+05:30", venue: "The Lantern Terrace", address: "Agra", mapsUrl: null, dressCode: "Jewel tones", description: { en: "Qawwali, dance and a night under the lanterns." } },
    { id: "e3", kind: "ceremony", name: { en: "Nikah", gu: "નિકાહ", hi: "निकाह" }, short: { en: "Nikah", gu: "નિકાહ", hi: "निकाह" }, startsAt: "2027-02-20T19:00:00+05:30", endsAt: "2027-02-20T23:59:00+05:30", venue: "The Fountain Pavilion, Jannat Bagh", address: "Agra", mapsUrl: null, dressCode: "Traditional", description: { en: "Baraat at 7, nikah at 8, dinner by the fountains." } },
    { id: "e4", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-02-21T20:00:00+05:30", endsAt: "2027-02-21T23:59:00+05:30", venue: "The Moonlit Lawn", address: "Agra", mapsUrl: null, dressCode: "Formal", description: { en: "Dinner, music and the garden lit with a thousand lamps." } },
  ],
  venue: { name: "Jannat Bagh", address: "Yamuna bank, Agra", mapsUrl: null },
  families: [
    { title: { en: "The Qureshis" }, members: ["Mr. Javed & Mrs. Nazia Qureshi", "Lucknow"] },
    { title: { en: "The Siddiquis" }, members: ["Mr. Imtiaz & Mrs. Shabana Siddiqui", "Agra"] },
  ],
  blessedBy: { en: "“Two families, one garden — may it bloom forever.”" },
  gallery: [
    { url: "/templates/jannatbagh/couple/1.webp", alt: "Just us" },
    { url: "/templates/jannatbagh/couple/3.webp", alt: "A little dance" },
    { url: "/templates/jannatbagh/couple/6.webp", alt: "Side by side" },
    { url: "/templates/jannatbagh/couple/5.webp", alt: "The twirl" },
    { url: "/templates/jannatbagh/couple/2.webp", alt: "Forever" },
    { url: "/templates/jannatbagh/couple/4.webp", alt: "Sunshine" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-31" },
};

export const sampleAyodhya: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Janvi", gu: "જાન્હવી", hi: "जान्हवी" },
    parents: { en: "Mr. Alok & Mrs. Rekha Mishra" },
    photo: "/templates/ayodhya/couple/bride.webp",
    bio: { en: "A Kathak dancer from Janakpur who still keeps her grandmother's Madhubani paints." },
  },
  groom: {
    name: { en: "Raghav", gu: "રાઘવ", hi: "राघव" },
    parents: { en: "Mr. Sanjay & Mrs. Anju Tripathi" },
    photo: "/templates/ayodhya/couple/groom.webp",
    bio: { en: "An engineer from Ayodhya who never misses the evening aarti on the Saryu." },
  },
  brideFirst: true,
  date: "2027-02-07",
  city: { en: "Ayodhya, Uttar Pradesh", gu: "અયોધ્યા, ઉત્તર પ્રદેશ", hi: "अयोध्या, उत्तर प्रदेश" },
  heroImage: null,
  story: {
    en: "She came to Ayodhya for a dance festival; he was the volunteer who lost her music cue — twice. He made up for it with a boat ride on the Saryu during the evening aarti, and by the time the diyas floated past, they both knew.",
  },
  storyMilestones: [
    { label: { en: "2022" }, title: { en: "The festival" }, text: { en: "One missed music cue and a very long apology." }, photos: [] },
    { label: { en: "2024" }, title: { en: "Deepotsav" }, text: { en: "Lakhs of diyas on the ghats, and two people who only saw each other." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The question" }, text: { en: "On the steps of the Saryu at sunrise, with her parents' blessing already in his pocket." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, short: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-02-04T16:00:00+05:30", endsAt: "2027-02-04T20:00:00+05:30", venue: "The Marigold Courtyard", address: "Ayodhya", mapsUrl: null, dressCode: "Red & green", description: { en: "Henna, folk songs and lots of chai." } },
    { id: "e2", kind: "haldi", name: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, short: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, startsAt: "2027-02-05T10:00:00+05:30", endsAt: "2027-02-05T13:00:00+05:30", venue: "The Tulsi Angan", address: "Ayodhya", mapsUrl: null, dressCode: "Yellow & white", description: { en: "Turmeric, marigolds and a shower of rose water." } },
    { id: "e3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, short: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, startsAt: "2027-02-06T19:00:00+05:30", endsAt: "2027-02-06T23:30:00+05:30", venue: "The Saryu Lawns", address: "Ayodhya", mapsUrl: null, dressCode: "Festive colours", description: { en: "Bhajans, folk dances and both families on stage." } },
    { id: "e4", kind: "ceremony", name: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, short: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, startsAt: "2027-02-07T19:00:00+05:30", endsAt: "2027-02-07T23:59:00+05:30", venue: "Saryu Vatika, Ram Ghat", address: "Ayodhya", mapsUrl: null, dressCode: "Traditional", description: { en: "Baraat at 7, pheras by the holy fire at 10." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-02-08T20:00:00+05:30", endsAt: "2027-02-08T23:59:00+05:30", venue: "The Deepotsav Terrace", address: "Ayodhya", mapsUrl: null, dressCode: "Indo-western", description: { en: "Dinner under a thousand diyas." } },
  ],
  venue: { name: "Saryu Vatika", address: "Ram Ghat, Ayodhya", mapsUrl: null },
  families: [
    { title: { en: "The Mishras" }, members: ["Mr. Alok & Mrs. Rekha Mishra", "Janakpur"] },
    { title: { en: "The Tripathis" }, members: ["Mr. Sanjay & Mrs. Anju Tripathi", "Ayodhya"] },
  ],
  blessedBy: { en: "“Two families joined like Mithila and Ayodhya — in one sacred bond.”" },
  gallery: [
    { url: "/templates/ayodhya/couple/1.webp", alt: "Golden hour" },
    { url: "/templates/ayodhya/couple/6.webp", alt: "Smiles" },
    { url: "/templates/ayodhya/couple/2.webp", alt: "Just us" },
    { url: "/templates/ayodhya/couple/8.webp", alt: "Together" },
    { url: "/templates/ayodhya/couple/3.webp", alt: "Sunset" },
    { url: "/templates/ayodhya/couple/7.webp", alt: "Forever" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-15" },
};

export const sampleVelvetbox: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Myra", gu: "માયરા", hi: "मायरा" },
    parents: { en: "Mr. Rohit & Mrs. Anjali Malhotra" },
    photo: "/templates/velvetbox/couple/bride.webp",
    bio: { en: "A jewellery designer who believes every good story deserves a beautiful box." },
  },
  groom: {
    name: { en: "Advait", gu: "અદ્વૈત", hi: "अद्वैत" },
    parents: { en: "Mr. Sanjay & Mrs. Kavita Khanna" },
    photo: "/templates/velvetbox/couple/groom.webp",
    bio: { en: "An architect with a weakness for old fountain pens and handwritten letters." },
  },
  brideFirst: true,
  date: "2027-01-23",
  city: { en: "Mumbai, Maharashtra", gu: "મુંબઈ, મહારાષ્ટ્ર", hi: "मुंबई, महाराष्ट्र" },
  heroImage: null,
  story: {
    en: "He came into her studio to order a ring for his sister and left with her number written on the back of the box. For two years he wrote her a letter every month — real ink, real stamps. She kept every one of them in a velvet box, and that box is where this invitation began.",
  },
  storyPhoto: "/templates/velvetbox/couple/1.webp",
  storyMilestones: [
    { label: { en: "2023" }, title: { en: "The studio" }, text: { en: "A ring for his sister, and a phone number on the back of the box." }, photos: [] },
    { label: { en: "2025" }, title: { en: "Twenty-four letters" }, text: { en: "One every month, in green ink, sealed with gold wax." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The question" }, text: { en: "The twenty-fifth letter had a ring inside." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, short: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-01-20T16:00:00+05:30", endsAt: "2027-01-20T20:00:00+05:30", venue: "The Garden Terrace", address: "Colaba, Mumbai", mapsUrl: null, dressCode: "Pastels & florals", description: { en: "Henna, chai and a lot of old songs." } },
    { id: "e2", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, short: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, startsAt: "2027-01-21T19:30:00+05:30", endsAt: "2027-01-21T23:59:00+05:30", venue: "The Grand Ballroom", address: "Colaba, Mumbai", mapsUrl: null, dressCode: "Indo-western glam", description: { en: "Both families on stage — rehearsals are already serious." } },
    { id: "e3", kind: "cocktail", name: { en: "Cocktail Night", gu: "કૉકટેલ નાઇટ", hi: "कॉकटेल नाइट" }, short: { en: "Cocktail", gu: "કૉકટેલ", hi: "कॉकटेल" }, startsAt: "2027-01-22T20:30:00+05:30", endsAt: "2027-01-22T23:59:00+05:30", venue: "The Sea Lounge", address: "Colaba, Mumbai", mapsUrl: null, dressCode: "Black tie", description: { en: "Jazz, the sea breeze and a toast to the couple." } },
    { id: "e4", kind: "ceremony", name: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, short: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, startsAt: "2027-01-23T19:00:00+05:30", endsAt: "2027-01-23T23:59:00+05:30", venue: "The Emerald Room", address: "Colaba, Mumbai", mapsUrl: null, dressCode: "Traditional", description: { en: "Baraat at 7, pheras at 9, dinner after." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-01-24T20:00:00+05:30", endsAt: "2027-01-24T23:59:00+05:30", venue: "The Emerald Room", address: "Colaba, Mumbai", mapsUrl: null, dressCode: "Formal", description: { en: "Dinner, dancing and one last toast." } },
  ],
  venue: { name: "The Emerald Room", address: "Colaba, Mumbai", mapsUrl: null },
  families: [
    { title: { en: "The Malhotras" }, members: ["Mr. Rohit & Mrs. Anjali Malhotra", "Mumbai"] },
    { title: { en: "The Khannas" }, members: ["Mr. Sanjay & Mrs. Kavita Khanna", "New Delhi"] },
  ],
  blessedBy: { en: "“Two families, one beautiful story.”" },
  gallery: [
    { url: "/templates/velvetbox/couple/2.webp", alt: "Just us" },
    { url: "/templates/velvetbox/couple/4.webp", alt: "Laughing" },
    { url: "/templates/velvetbox/couple/5.webp", alt: "The mirror" },
    { url: "/templates/velvetbox/couple/3.webp", alt: "Closer" },
    { url: "/templates/velvetbox/couple/6.webp", alt: "Side by side" },
    { url: "/templates/velvetbox/couple/1.webp", alt: "Forever" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-05" },
};

export const sampleSheeshmahal: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Meher", gu: "મેહર", hi: "मेहर" },
    parents: { en: "Mr. Arvind & Mrs. Kavita Shekhawat" },
  },
  groom: {
    name: { en: "Rudra", gu: "રુદ્ર", hi: "रुद्र" },
    parents: { en: "Mr. Harsh & Mrs. Nandita Rathore" },
  },
  brideFirst: true,
  date: "2027-02-20",
  city: { en: "Jaipur, Rajasthan", gu: "જયપુર, રાજસ્થાન", hi: "जयपुर, राजस्थान" },
  heroImage: null,
  story: {
    en: "She designs jewellery in Jaipur; he restores old palaces. They met on a scaffold under a mirrored ceiling, arguing about which tiny mirror to fix first. They still haven't agreed — but they did say yes.",
  },
  storyPhoto: null,
  storyMilestones: [
    { label: { en: "2022" }, title: { en: "The ceiling" }, text: { en: "Ten thousand tiny mirrors and one very long argument." }, photos: [] },
    { label: { en: "2024" }, title: { en: "A thousand candles" }, text: { en: "He lit every lamp in the mirror hall for her birthday." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The question" }, text: { en: "One candle, one ring, and a palace full of reflections saying yes." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, short: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-02-17T16:00:00+05:30", endsAt: "2027-02-17T20:00:00+05:30", venue: "The Garden Court", address: "Jaipur", mapsUrl: null, dressCode: "Emerald & florals", description: { en: "Henna, folk songs and a lot of chai." } },
    { id: "e2", kind: "haldi", name: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, short: { en: "Haldi", gu: "હલ્દી", hi: "हल्दी" }, startsAt: "2027-02-18T10:00:00+05:30", endsAt: "2027-02-18T13:00:00+05:30", venue: "The Sun Terrace", address: "Jaipur", mapsUrl: null, dressCode: "Yellow & ivory", description: { en: "Turmeric, marigolds and no white shoes." } },
    { id: "e3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, short: { en: "Sangeet", gu: "સંગીત", hi: "संगीत" }, startsAt: "2027-02-18T19:30:00+05:30", endsAt: "2027-02-18T23:30:00+05:30", venue: "The Mirror Hall", address: "Jaipur", mapsUrl: null, dressCode: "Jewel tones", description: { en: "Both families on stage. Rehearsals have been intense." } },
    { id: "e4", kind: "ceremony", name: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, short: { en: "Shaadi", gu: "શાદી", hi: "शादी" }, startsAt: "2027-02-20T19:30:00+05:30", endsAt: "2027-02-20T23:59:00+05:30", venue: "Aaina Bagh Palace Courtyard", address: "Jaipur", mapsUrl: null, dressCode: "Traditional", description: { en: "Baraat at 7, pheras under the stars at 9." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-02-21T20:00:00+05:30", endsAt: "2027-02-21T23:59:00+05:30", venue: "The Durbar Lawns", address: "Jaipur", mapsUrl: null, dressCode: "Black tie · Indo-western", description: { en: "Dinner, speeches and one last dance." } },
  ],
  venue: { name: "Aaina Bagh Palace", address: "Jaipur, Rajasthan", mapsUrl: null },
  families: [
    { title: { en: "The Shekhawats" }, members: ["Mr. Arvind & Mrs. Kavita Shekhawat", "Jaipur"] },
    { title: { en: "The Rathores" }, members: ["Mr. Harsh & Mrs. Nandita Rathore", "Jodhpur"] },
  ],
  blessedBy: { en: "“Two families, reflected in one light.”" },
  gallery: [
    { url: "/templates/sheeshmahal/couple/2.webp", alt: "Just us" },
    { url: "/templates/sheeshmahal/couple/5.webp", alt: "In the mirror" },
    { url: "/templates/sheeshmahal/couple/1.webp", alt: "Golden hour" },
    { url: "/templates/sheeshmahal/couple/4.webp", alt: "Forever" },
    { url: "/templates/sheeshmahal/couple/3.webp", alt: "The first look" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-10" },
};

export const sampleSafedrann: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Krupa", gu: "કૃપા", hi: "कृपा" },
    parents: { en: "Mr. Hasmukh & Mrs. Nayna Thakkar" },
    photo: "/templates/safedrann/couple/bride.webp",
    bio: { en: "A textile designer from Bhuj who grew up between her grandmother's mirror-work and the white salt." },
  },
  groom: {
    name: { en: "Devang", gu: "દેવાંગ", hi: "देवांग" },
    parents: { en: "Mr. Mahesh & Mrs. Bhavna Joshi" },
    photo: "/templates/safedrann/couple/groom.webp",
    bio: { en: "An architect from Ahmedabad who came to photograph bhungas and never wanted to leave." },
  },
  brideFirst: true,
  date: "2027-01-22",
  city: { en: "Dhordo, Kutch, Gujarat", gu: "ધોરડો, કચ્છ, ગુજરાત", hi: "धोरडो, कच्छ, गुजरात" },
  heroImage: null,
  story: {
    en: "He came to Kutch to photograph its round mud houses; she was the one who showed him which bhunga had the most beautiful mirror-work — her grandmother's. He stayed for one more full moon, then another. Three Rann Utsavs later, he asked her on the white salt, at midnight, with her grandmother watching from the doorway.",
  },
  storyPhoto: null,
  storyMilestones: [
    { label: { en: "2023" }, title: { en: "The bhunga" }, text: { en: "A camera, a wrong turn and a grandmother's mirror-work house." }, photos: [] },
    { label: { en: "2024" }, title: { en: "Every full moon" }, text: { en: "He came back each month to see the salt glow — and her." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The question" }, text: { en: "At midnight on the White Rann, with a ring and a camel for a witness." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "custom", name: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, short: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, startsAt: "2027-01-20T09:00:00+05:30", endsAt: "2027-01-20T11:00:00+05:30", venue: "The Bhunga Courtyard", address: "Dhordo, Kutch", mapsUrl: null, dressCode: "Traditional", description: { en: "Ganesh sthapana and the first pole of the mandap." } },
    { id: "e2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "पीठी" }, short: { en: "Pithi", gu: "પીઠી", hi: "पीठी" }, startsAt: "2027-01-20T11:30:00+05:30", endsAt: "2027-01-20T14:00:00+05:30", venue: "The Bhunga Courtyard", address: "Dhordo, Kutch", mapsUrl: null, dressCode: "Yellow & white", description: { en: "Turmeric, laughter and old wedding songs." } },
    { id: "e3", kind: "mehndi", name: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, short: { en: "Mehendi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-01-20T16:00:00+05:30", endsAt: "2027-01-20T20:00:00+05:30", venue: "The Mirror Tent", address: "Dhordo, Kutch", mapsUrl: null, dressCode: "Bandhani & mirror-work", description: { en: "Henna, chai and Kutchi folk music." } },
    { id: "e4", kind: "garba", name: { en: "Garba Raas", gu: "ગરબા રાસ", hi: "गरबा रास" }, short: { en: "Garba Raas", gu: "ગરબા રાસ", hi: "गरबा रास" }, startsAt: "2027-01-21T20:00:00+05:30", endsAt: "2027-01-21T23:59:00+05:30", venue: "On the White Rann", address: "Dhordo, Kutch", mapsUrl: null, dressCode: "Chaniya choli & kediyu", description: { en: "Garba and dandiya on the salt, under a nearly full moon." } },
    { id: "e5", kind: "ceremony", name: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मेलाप" }, short: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मेलाप" }, startsAt: "2027-01-22T19:00:00+05:30", endsAt: "2027-01-22T23:59:00+05:30", venue: "The Full Moon Mandap, White Rann", address: "Dhordo, Kutch", mapsUrl: null, dressCode: "Traditional", description: { en: "Jaan at 7, hast melap at 8, dinner under the full moon." } },
    { id: "e6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, short: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-01-23T20:00:00+05:30", endsAt: "2027-01-23T23:59:00+05:30", venue: "The Lantern Village", address: "Dhordo, Kutch", mapsUrl: null, dressCode: "Formal", description: { en: "Dinner, folk music and a sky full of lanterns." } },
  ],
  venue: { name: "The White Rann", address: "Dhordo, Kutch", mapsUrl: null },
  families: [
    { title: { en: "The Thakkars" }, members: ["Mr. Hasmukh & Mrs. Nayna Thakkar", "Bhuj, Kutch"] },
    { title: { en: "The Joshis" }, members: ["Mr. Mahesh & Mrs. Bhavna Joshi", "Ahmedabad"] },
  ],
  blessedBy: { en: "“Two families, one full moon — may it shine on them forever.”" },
  gallery: [
    { url: "/templates/safedrann/couple/1.webp", alt: "Just us" },
    { url: "/templates/safedrann/couple/2.webp", alt: "The garden" },
    { url: "/templates/safedrann/couple/3.webp", alt: "Closer" },
    { url: "/templates/safedrann/couple/4.webp", alt: "Hand in hand" },
    { url: "/templates/safedrann/couple/5.webp", alt: "Forever" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-05" },
};

export const sampleFilmy: WeddingData = {
  ...sampleWedding,
  bride: { name: { en: "Riya", gu: "રિયા", hi: "रिया" }, parents: { en: "The Sharma Family" } },
  groom: { name: { en: "Kabir", gu: "કબીર", hi: "कबीर" }, parents: { en: "The Malhotra Family" } },
  brideFirst: false,
  date: "2027-02-06",
  city: { en: "Mumbai", gu: "મુંબઈ", hi: "मुंबई" },
  heroImage: null,
  story: { en: "Two strangers, one crowded Mumbai local, and a love story nobody saw coming — least of all them." },
  storyPhoto: null,
  storyMilestones: [
    { label: { en: "2019" }, title: { en: "The meet-cute" }, text: { en: "One seat on the 8:47 Churchgate local. Both of them stood the whole way, pretending not to notice each other." }, photos: [] },
    { label: { en: "2021" }, title: { en: "The interval twist" }, text: { en: "Two cities, one very long-distance year, and more voice notes than either of them will admit to." }, photos: [] },
    { label: { en: "2026" }, title: { en: "The climax" }, text: { en: "He proposed on Marine Drive in the rain. She said yes before he finished the line." }, photos: [] },
  ],
  events: [
    { id: "e1", kind: "haldi", name: { en: "Haldi Hungama", gu: "હલ્દી હંગામા", hi: "हल्दी हंगामा" }, short: { en: "Haldi Hungama", gu: "હલ્દી હંગામા", hi: "हल्दी हंगामा" }, startsAt: "2027-02-04T11:00:00+05:30", endsAt: "2027-02-04T14:00:00+05:30", venue: "Sharma House", address: "Bandra West, Mumbai", mapsUrl: null, dressCode: "Yellow, obviously", description: { en: "Turmeric fights are encouraged. White clothes are not." } },
    { id: "e2", kind: "mehndi", name: { en: "Mehendi Mashup", gu: "મહેંદી મૅશઅપ", hi: "मेहंदी मैशअप" }, short: { en: "Mehendi Mashup", gu: "મહેંદી મૅશઅપ", hi: "मेहंदी मैशअप" }, startsAt: "2027-02-04T17:00:00+05:30", endsAt: "2027-02-04T21:00:00+05:30", venue: "The Terrace, Sharma House", address: "Bandra West, Mumbai", mapsUrl: null, dressCode: "Greens & florals", description: { en: "Henna, antakshari and a surprise performance by the cousins." } },
    { id: "e3", kind: "sangeet", name: { en: "Sangeet: The Dance-Off", gu: "સંગીત: ધ ડાન્સ-ઑફ", hi: "संगीत: द डांस-ऑफ़" }, short: { en: "Sangeet: The Dance-Off", gu: "સંગીત: ધ ડાન્સ-ઑફ", hi: "संगीत: द डांस-ऑफ़" }, startsAt: "2027-02-05T20:00:00+05:30", endsAt: "2027-02-06T01:00:00+05:30", venue: "The Grand Ballroom", address: "Juhu, Mumbai", mapsUrl: null, dressCode: "Sequins & sneakers", description: { en: "Malhotras vs Sharmas. Judges: Dadi and Nani. No appeals." } },
    { id: "e4", kind: "ceremony", name: { en: "Title Track: The Pheras", gu: "ટાઇટલ ટ્રૅક: ફેરા", hi: "टाइटल ट्रैक: फेरे" }, short: { en: "Title Track: The Pheras", gu: "ટાઇટલ ટ્રૅક: ફેરા", hi: "टाइटल ट्रैक: फेरे" }, startsAt: "2027-02-06T19:00:00+05:30", endsAt: "2027-02-06T23:00:00+05:30", venue: "Sea-facing Lawns", address: "Juhu, Mumbai", mapsUrl: null, dressCode: "Traditional", description: { en: "The scene we've all been waiting for. Tissues provided." } },
    { id: "e5", kind: "reception", name: { en: "After-Party Remix", gu: "આફ્ટર-પાર્ટી રીમિક્સ", hi: "आफ़्टर-पार्टी रीमिक्स" }, short: { en: "After-Party Remix", gu: "આફ્ટર-પાર્ટી રીમિક્સ", hi: "आफ़्टर-पार्टी रीमिक्स" }, startsAt: "2027-02-07T20:00:00+05:30", endsAt: "2027-02-08T00:00:00+05:30", venue: "Skyline Rooftop", address: "Lower Parel, Mumbai", mapsUrl: null, dressCode: "Party glam", description: { en: "The reception, but louder. Bring your best filmy step." } },
  ],
  venue: { name: "Juhu Lawns", address: "Juhu, Mumbai", mapsUrl: null },
  families: [
    { title: { en: "The Malhotras" }, members: ["The Malhotra Family", "Mumbai"] },
    { title: { en: "The Sharmas" }, members: ["The Sharma Family", "Mumbai"] },
  ],
  gallery: [
    { url: "/templates/filmy/couple/1.webp", alt: "Scene 1 · First look" },
    { url: "/templates/filmy/couple/2.webp", alt: "Scene 4 · The chase" },
    { url: "/templates/filmy/couple/3.webp", alt: "Scene 7 · Monsoon song" },
    { url: "/templates/filmy/couple/4.webp", alt: "Scene 9 · The proposal" },
    { url: "/templates/filmy/couple/5.webp", alt: "Scene 12 · Family approval" },
    { url: "/templates/filmy/couple/6.webp", alt: "Scene 15 · Happily ever after" },
  ],
  travel: [],
  contacts: [],
  rituals: [],
  music: null,
  rsvp: { enabled: true, deadline: "2027-01-20" },
  film: {
    title: "FILMY\nFOREVER",
    presenter: { en: "MALHOTRA & SHARMA FAMILIES PRESENT" },
    tagline: { en: "Ek local train. Do dil. Aur ek bahut, bahut badi shaadi." },
    release: { en: "IN MANDAPS 06 · 02 · 2027" },
    review: { en: "“Blockbuster of the year” — Sharma Aunty" },
    billing: { en: "A DIL SE INVITE PRODUCTION · STORY KABIR & RIYA · SCREENPLAY BOTH MOTHERS · DIALOGUES RIYA (MOSTLY) · MUSIC THE DHOL WALA · CHOREOGRAPHY CHINTU (AGE 9) · COSTUMES BUA JI'S OPINIONS · FILMED ON LOCATION IN MUMBAI" },
    credits: [
      { role: { en: "Starring" }, who: { en: "Kabir Malhotra" }, as: { en: "as The Hero Who Finally Replied" }, big: true },
      { role: { en: "and" }, who: { en: "Riya Sharma" }, as: { en: "as The Heroine Who Was Always Right" }, big: true },
      { role: { en: "Produced by" }, who: { en: "The Malhotra Family\nThe Sharma Family" } },
      { role: { en: "Executive producer" }, who: { en: "Dadi (final approval)" } },
      { role: { en: "Special appearance" }, who: { en: "Pinky Bua's Opinions" } },
      { role: { en: "Comic relief" }, who: { en: "Kabir's College Gang" } },
      { role: { en: "Choreography" }, who: { en: "Chintu, age 9" } },
      { role: { en: "Catering & emotional support" }, who: { en: "Sharma Kitchen" } },
      { role: { en: "Stunts" }, who: { en: "Mama Ji on the dance floor" } },
      { role: { en: "Continuity" }, who: { en: "The Family WhatsApp Group" } },
      { role: { en: "No hearts were broken" }, who: { en: "in the making of this film" } },
    ],
    certificate: {
      rows: [
        { label: { en: "Title" }, value: { en: "Filmy Forever" } },
        { label: { en: "Category" }, value: { en: "U — Unlimited Affection" } },
        { label: { en: "Suitable for" }, value: { en: "All Mausis, Chachas, neighbours & that one uninvited cousin" } },
        { label: { en: "Language" }, value: { en: "Hinglish, with Punjabi subtitles" } },
        { label: { en: "Running time" }, value: { en: "Forever (with interval)" } },
        { label: { en: "Warnings" }, value: { en: "Dancing, happy tears, excessive gulab jamun" } },
      ],
    },
    scenes: [
      { take: "1", roll: "2019", title: { en: "Churchgate local, 8:47 AM" }, text: { en: "One seat. Two people. He stood up. She said “I'm fine”. They both stood the entire ride." } },
      { take: "14", roll: "2021", title: { en: "Marine Drive, monsoon" }, text: { en: "One umbrella, zero coordination. Very filmy. Very wet. Very much in love." } },
      { take: "1", roll: "2025", title: { en: "Both families, one table" }, text: { en: "Butter chicken diplomacy. The mothers agreed before dessert arrived." } },
      { take: "1", roll: "2026", title: { en: "Same platform. On one knee." }, text: { en: "Churchgate, 8:47 AM, seven years later. The whole compartment clapped." } },
    ],
    interval: { emoji: "🥟☕", line: { en: "Grab a samosa. The second half is the wedding." } },
    boxoffice: { reservedSeats: "A2,A3,A6,A7,B1,B8,D4,D5,F1,F2,E7", maxSeats: 6, showName: { en: "The Premiere" }, showTime: { en: "06 FEB · 7 PM" }, screenName: { en: "Juhu Lawns" } },
    reviews: [
      { stars: "★★★★★", quote: { en: "Two hankies. Maybe three." }, by: { en: "Kabir's Mom" } },
      { stars: "★★★★½", quote: { en: "Would be five stars if the DJ plays my song." }, by: { en: "Pinky Bua" } },
      { stars: "★★★★★", quote: { en: "Better plot than every serial I watch." }, by: { en: "Dadi" } },
    ],
    ending: { line: { en: "Yeh toh bas trailer tha." } },
  },
};

/** Meenakari: a Gujarati wedding in Ahmedabad, written out in all three languages. */
export const sampleMeenakari: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Riddhi", gu: "રિદ્ધિ", hi: "रिद्धि" },
    parents: { en: "Smt. Kalpanaben & Shri Nileshbhai Patel", gu: "શ્રીમતી કલ્પનાબેન અને શ્રી નિલેશભાઈ પટેલ", hi: "श्रीमती कल्पनाबेन एवं श्री नीलेशभाई पटेल" },
    photo: "/templates/velvetbox/couple/bride.webp",
  },
  groom: {
    name: { en: "Harshil", gu: "હર્ષિલ", hi: "हर्षिल" },
    parents: { en: "Smt. Varshaben & Shri Dineshbhai Shah", gu: "શ્રીમતી વર્ષાબેન અને શ્રી દિનેશભાઈ શાહ", hi: "श्रीमती वर्षाबेन एवं श्री दिनेशभाई शाह" },
    photo: "/templates/velvetbox/couple/groom.webp",
  },
  brideFirst: true,
  date: "2027-12-17",
  city: { en: "Ahmedabad", gu: "અમદાવાદ", hi: "अहमदाबाद" },
  heroImage: null,
  blessing: "વક્રતુણ્ડ મહાકાય સૂર્યકોટિ સમપ્રભ ।\nનિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥",
  blessedBy: undefined,
  grandparents: { en: "Smt. Hansaben &\nShri Rameshbhai Patel", gu: "શ્રીમતી હંસાબેન અને\nશ્રી રમેશભાઈ પટેલ", hi: "श्रीमती हंसाबेन एवं\nश्री रमेशभाई पटेल" },
  invitation: {
    en: "request the honour of your presence at the wedding of their granddaughter, and invite you to bless the couple as they begin their life together.",
    gu: "અમારી પૌત્રી ચિ. રિદ્ધિના શુભ લગ્ન ચિ. હર્ષિલ સાથે નિરધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી નવદંપતીને આશીર્વાદ આપશો.",
    hi: "हमारी पौत्री सौ. रिद्धि का शुभ विवाह चि. हर्षिल के साथ होना निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर नवदंपति को आशीर्वाद दें।",
  },
  welcome: {
    en: "We have been counting the days, and the nicest part of the wait is knowing that you will be there.",
    gu: "અમે દિવસો ગણી રહ્યાં છીએ, અને આપ સૌ સાથે હશો એ જ સૌથી મોટો આનંદ છે.",
    hi: "हम दिन गिन रहे हैं, और सबसे बड़ी खुशी यही है कि आप सब साथ होंगे।",
  },
  story: { en: "", gu: "", hi: "" },
  storyPhoto: null,
  storyMilestones: [
    {
      label: { en: "Uttarayan 2022", gu: "ઉત્તરાયણ 2022", hi: "उत्तरायण 2022" },
      title: { en: "The kite on the wrong terrace", gu: "ભૂલથી આવેલી પતંગ", hi: "ग़लत छत पर उतरी पतंग" },
      text: { en: "Harshil's kite came down on the Patel terrace in the old city. He climbed over to fetch it and stayed for undhiyu.", gu: "હર્ષિલની પતંગ પોળમાં પટેલ પરિવારની અગાશીએ ઊતરી. લેવા ગયા અને ઊંધિયું જમવા રોકાઈ ગયા.", hi: "हर्षिल की पतंग पोल में पटेल परिवार की छत पर उतरी। वे लेने गए और ऊँधियू खाने रुक गए।" },
      photos: [],
    },
    {
      label: { en: "Monsoon 2025", gu: "ચોમાસું 2025", hi: "मानसून 2025" },
      title: { en: "One umbrella on the riverfront", gu: "રિવરફ્રન્ટ પર એક છત્રી", hi: "रिवरफ़्रंट पर एक छाता" },
      text: { en: "It rained, they walked, and somewhere between two bridges he asked. Riddhi said yes before the next lamp post.", gu: "વરસાદમાં ચાલતાં ચાલતાં, બે પુલ વચ્ચે ક્યાંક તેમણે પૂછ્યું. આગલા થાંભલા પહેલાં રિદ્ધિએ હા પાડી.", hi: "बारिश में चलते-चलते, दो पुलों के बीच कहीं उन्होंने पूछा। अगले खंभे से पहले रिद्धि ने हाँ कह दी।" },
      photos: ["/templates/velvetbox/couple/6.webp"],
    },
    {
      label: { en: "Akshaya Tritiya 2027", gu: "અખાત્રીજ 2027", hi: "अक्षय तृतीया 2027" },
      title: { en: "Two families, one plate of sweets", gu: "બે પરિવાર, એક મીઠાઈનો થાળ", hi: "दो परिवार, मिठाई का एक थाल" },
      text: { en: "The elders met, the date was found, and the pedas were gone in ten minutes.", gu: "વડીલો મળ્યા, મુહૂર્ત નીકળ્યું અને પેંડા દસ મિનિટમાં પૂરા.", hi: "बड़े मिले, मुहूर्त निकला और पेड़े दस मिनट में ख़त्म।" },
      photos: [],
    },
  ],
  events: [
    { id: "e1", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2027-12-15T09:30:00+05:30", endsAt: "2027-12-15T12:00:00+05:30", venue: "Patel Residence", address: "Bodakdev", mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bodakdev+Ahmedabad", dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#e9a90f" }, { name: "Marigold", hex: "#e27420" }, { name: "Ivory", hex: "#f3e6c8" }], description: {} },
    { id: "e2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2027-12-15T16:00:00+05:30", endsAt: "2027-12-15T20:00:00+05:30", venue: "Patel Residence", address: "Bodakdev", mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bodakdev+Ahmedabad", dressCode: null, colors: [{ name: "Leaf green", hex: "#5f7f2c" }, { name: "Parrot", hex: "#1f8a5b" }], description: {} },
    { id: "e3", kind: "garba", name: { en: "Garba Night", gu: "ગરબા રાત્રિ", hi: "गरबा रात्रि" }, short: { en: "Garba", gu: "ગરબા", hi: "गरबा" }, startsAt: "2027-12-16T20:00:00+05:30", endsAt: "2027-12-16T23:59:00+05:30", venue: "Rangoli Lawns", address: "SG Highway", mapsUrl: "https://www.google.com/maps/search/?api=1&query=SG+Highway+Ahmedabad", dressCode: "chaniya choli, kediyu", colors: [{ name: "Rani pink", hex: "#c01e63" }, { name: "Peacock", hex: "#0f6e73" }, { name: "Marigold", hex: "#e27420" }], description: {} },
    { id: "e4", kind: "ceremony", name: { en: "Wedding", gu: "શુભ લગ્ન", hi: "शुभ विवाह" }, startsAt: "2027-12-17T18:30:00+05:30", endsAt: "2027-12-17T20:30:00+05:30", venue: "Shri Vatika", address: "Sindhu Bhavan Road", mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sindhu+Bhavan+Road+Ahmedabad", dressCode: null, colors: [{ name: "Garnet", hex: "#8c1a38" }, { name: "Gold", hex: "#c99a3f" }], description: {} },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-12-17T20:30:00+05:30", endsAt: "2027-12-17T23:30:00+05:30", venue: "Shri Vatika", address: "Sindhu Bhavan Road", mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sindhu+Bhavan+Road+Ahmedabad", dressCode: null, description: {} },
  ],
  venue: { name: "Shri Vatika", address: "Sindhu Bhavan Road, Bodakdev, Ahmedabad", mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sindhu+Bhavan+Road+Ahmedabad" },
  families: [
    { title: { en: "Patel family", gu: "પટેલ પરિવાર", hi: "पटेल परिवार" }, members: ["Smt. Hansaben & Shri Rameshbhai Patel", "Smt. Kalpanaben & Shri Nileshbhai Patel", "Dhruvi & Parth Patel", "Jigna & Ketan Amin"] },
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Smt. Sharadaben & Shri Kantilal Shah", "Smt. Varshaben & Shri Dineshbhai Shah", "Mansi Shah", "Bina & Paresh Mehta"] },
  ],
  gallery: [
    { url: "/templates/velvetbox/couple/2.webp", alt: "Just us" },
    { url: "/templates/velvetbox/couple/3.webp", alt: "A quiet minute" },
    { url: "/templates/velvetbox/couple/5.webp", alt: "Getting ready" },
    { url: "/templates/velvetbox/couple/1.webp", alt: "In the garden" },
    { url: "/templates/velvetbox/couple/4.webp", alt: "That laugh" },
    { url: "/templates/velvetbox/couple/6.webp", alt: "On the terrace" },
  ],
  rituals: ["ganesh_sthapana", "mameru", "pithi", "jaan", "hasta_melap", "saptapadi"].map((k) => ({ title: ritualPresets[k].title, native: ritualPresets[k].title.gu ?? ritualPresets[k].native, text: ritualPresets[k].text })),
  travel: [
    { icon: "plane", title: { en: "By air", gu: "વિમાન માર્ગે", hi: "हवाई मार्ग से" }, text: { en: "Ahmedabad airport is about 40 minutes from the venue by car.", gu: "અમદાવાદ ઍરપોર્ટથી સ્થળ કાર દ્વારા લગભગ ૪૦ મિનિટ દૂર છે.", hi: "अहमदाबाद हवाई अड्डे से स्थल कार द्वारा लगभग ४० मिनट दूर है।" } },
    { icon: "train", title: { en: "By train", gu: "ટ્રેન દ્વારા", hi: "रेल से" }, text: { en: "Get down at Ahmedabad Junction or Sabarmati. Tell us your train and someone will meet you.", gu: "અમદાવાદ જંક્શન કે સાબરમતી ઊતરશો. ટ્રેન જણાવશો તો અમે લેવા આવીશું.", hi: "अहमदाबाद जंक्शन या साबरमती उतरें। ट्रेन बता दें, हम लेने आएँगे।" } },
    { icon: "hotel", title: { en: "Where to stay", gu: "રોકાણ", hi: "ठहरने की जगह" }, text: { en: "Rooms are kept for our guests near Bodakdev. Write to us in your reply.", gu: "મહેમાનો માટે બોડકદેવ પાસે રૂમ રાખ્યા છે. જવાબમાં લખી જણાવશો.", hi: "मेहमानों के लिए बोडकदेव के पास कमरे रखे हैं। जवाब में लिख दें।" } },
    { icon: "weather", title: { en: "December evenings", gu: "ડિસેમ્બરની સાંજ", hi: "दिसंबर की शामें" }, text: { en: "Days are pleasant, evenings turn cool. A light shawl is a good idea for the garba.", gu: "દિવસ ખુશનુમા, સાંજે ઠંડક. ગરબા માટે હળવી શાલ રાખશો.", hi: "दिन सुहावने, शामें ठंडी। गरबा के लिए हल्की शॉल रखें।" } },
  ],
  contacts: [
    { name: "Parth Patel", phone: "+919800000003", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Mansi Shah", phone: "+919800000004", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  music: null,
  rsvp: { enabled: true, deadline: "2027-12-01" },
  hashtag: "#RiddhiKaHarshil",
  closing: { en: "Your blessings are our greatest gift", gu: "આપના આશીર્વાદ એ જ અમારી અમૂલ્ય ભેટ", hi: "आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है" },
};

/** Aaras: a Jain wedding in Palitana. No Tirthankara is named or shown; the blessing is the Navkar Mantra. */
export const sampleAaras: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Diya", gu: "દિયા", hi: "दिया" },
    parents: { en: "Smt. Hetalben & Shri Rajeshbhai Shah", gu: "શ્રીમતી હેતલબેન અને શ્રી રાજેશભાઈ શાહ", hi: "श्रीमती हेतलबेन एवं श्री राजेशभाई शाह" },
    photo: "/templates/velvetbox/couple/bride.webp",
  },
  groom: {
    name: { en: "Manan", gu: "મનન", hi: "मनन" },
    parents: { en: "Smt. Jigishaben & Shri Bhaveshbhai Mehta", gu: "શ્રીમતી જિગીષાબેન અને શ્રી ભાવેશભાઈ મહેતા", hi: "श्रीमती जिगीषाबेन एवं श्री भावेशभाई महेता" },
    photo: "/templates/velvetbox/couple/groom.webp",
  },
  // Jain: the traditional kankotri opens with Jai Jinendra and prints no deity.
  kankotri: kankotriContentOf({ invocations: [{ en: "|| Jai Jinendra ||", gu: "॥ જય જિનેન્દ્ર ॥", hi: "॥ जय जिनेन्द्र ॥" }], invitation: { invocation: { en: "|| Jai Jinendra ||", gu: "॥ જય જિનેન્દ્ર ॥", hi: "॥ जय जिनेन्द्र ॥" } }, events: { invocation: { en: "|| Jai Jinendra ||", gu: "॥ જય જિનેન્દ્ર ॥", hi: "॥ जय जिनेन्द्र ॥" } }, family: { invocation: { en: "|| Jai Jinendra ||", gu: "॥ જય જિનેન્દ્ર ॥", hi: "॥ जय जिनेन्द्र ॥" } }, deity: { kind: "none" } }),
  brideFirst: true,
  date: "2028-02-18",
  city: { en: "Palitana", gu: "પાલીતાણા", hi: "पालीताणा" },
  heroImage: null,
  blessing: "णमो अरिहंताणं ।\nणमो सिद्धाणं ।\nणमो आयरियाणं ।\nणमो उवज्झायाणं ।\nणमो लोए सव्वसाहूणं ॥",
  blessedBy: undefined,
  grandparents: { en: "Smt. Kantaben &\nShri Navinchandra Shah", gu: "શ્રીમતી કાંતાબેન અને\nશ્રી નવીનચંદ્ર શાહ", hi: "श्रीमती कांताबेन एवं\nश्री नवीनचंद्र शाह" },
  invitation: {
    en: "request the honour of your presence at the wedding of their granddaughter, and invite you to bless the couple as they begin their life together.",
    gu: "અમારી પૌત્રી ચિ. દિયાના શુભ લગ્ન ચિ. મનન સાથે નિરધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી નવદંપતીને આશીર્વાદ આપશો.",
    hi: "हमारी पौत्री सौ. दिया का शुभ विवाह चि. मनन के साथ होना निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर नवदंपति को आशीर्वाद दें।",
  },
  welcome: {
    en: "We look forward to welcoming you at the foot of Shatrunjay.",
    gu: "શત્રુંજયની તળેટીમાં આપને આવકારવા અમે આતુર છીએ.",
    hi: "शत्रुंजय की तलहटी में आपके स्वागत की प्रतीक्षा है।",
  },
  story: {
    en: "Two families who have walked the same pilgrimage for years, and two children who only met last winter.",
    gu: "વર્ષોથી સાથે યાત્રા કરતા બે પરિવાર, અને ગયા શિયાળે જ મળેલાં બે સંતાનો.",
    hi: "वर्षों से साथ यात्रा करते दो परिवार, और पिछली सर्दी में ही मिले दो बच्चे।",
  },
  storyMilestones: [],
  storyPhoto: null,
  events: [
    { id: "a1", kind: "custom", name: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, startsAt: "2028-02-16T09:00:00+05:30", endsAt: "2028-02-16T11:00:00+05:30", venue: "Shah Residence", address: "Taleti Road", mapsUrl: null, dressCode: "yellow and white", colors: [{ name: "Turmeric", hex: "#e9a90f" }, { name: "Ivory", hex: "#f3e6c8" }], description: {} },
    { id: "a2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-02-16T15:00:00+05:30", endsAt: "2028-02-16T17:30:00+05:30", venue: "Shah Residence", address: "Taleti Road", mapsUrl: null, dressCode: null, colors: [{ name: "Leaf green", hex: "#5f7f2c" }], description: {} },
    { id: "a3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત સંધ્યા", hi: "संगीत संध्या" }, startsAt: "2028-02-17T19:00:00+05:30", endsAt: "2028-02-17T22:00:00+05:30", venue: "Kalpavruksh Lawns", address: "Taleti Road", mapsUrl: null, dressCode: "festive", colors: [{ name: "Saffron", hex: "#c2661a" }], description: {} },
    { id: "a4", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-02-18T10:00:00+05:30", endsAt: "2028-02-18T13:00:00+05:30", venue: "Kalpavruksh Lawns", address: "Taleti Road", mapsUrl: null, dressCode: null, colors: [{ name: "Maroon", hex: "#6e1f2a" }, { name: "Gold", hex: "#c99a3f" }], description: {} },
    { id: "a5", kind: "reception", name: { en: "Chauvihar Dinner", gu: "ચૌવિહાર ભોજન", hi: "चौविहार भोजन" }, startsAt: "2028-02-18T16:30:00+05:30", endsAt: "2028-02-18T18:15:00+05:30", venue: "Kalpavruksh Lawns", address: "Taleti Road", mapsUrl: null, dressCode: null, description: { en: "Served before sunset.", gu: "સૂર્યાસ્ત પહેલાં પીરસાશે.", hi: "सूर्यास्त से पहले परोसा जाएगा।" } },
  ],
  venue: { name: "Kalpavruksh Lawns", address: "Taleti Road, Palitana", mapsUrl: null },
  families: [
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Smt. Kantaben & Shri Navinchandra Shah", "Smt. Hetalben & Shri Rajeshbhai Shah", "Khushbu & Jay Shah"] },
    { title: { en: "Mehta family", gu: "મહેતા પરિવાર", hi: "महेता परिवार" }, members: ["Smt. Lilavatiben & Shri Chandulal Mehta", "Smt. Jigishaben & Shri Bhaveshbhai Mehta", "Riya Mehta"] },
  ],
  gallery: [1, 2, 3, 4, 5].map((n) => ({ url: `/templates/velvetbox/couple/${n}.webp` })),
  rituals: [
    ["Lagna Lekhan", "લગ્ન લેખન", "लग्न लेखन", "The auspicious day and hour are written down and sent to the groom's family."],
    ["Mameru", "મામેરું", "मामेरा", "The bride's maternal uncle arrives with gifts and blessings."],
    ["Mandap Ropan", "મંડપ રોપણ", "मंडप रोपण", "The mandap is raised and made ready with prayer."],
    ["Hasta Melap", "હસ્ત મેળાપ", "हस्त मिलाप", "The hands of the couple are joined."],
    ["Mangal Phera", "મંગળ ફેરા", "मंगल फेरे", "The couple walk around the sacred fire."],
    ["Ashirvad", "આશીર્વાદ", "आशीर्वाद", "Elders bless the couple as they begin their life together."],
  ].map(([en, gu, hi, text]) => ({ title: { en, gu, hi }, native: gu, text: { en: text } })),
  travel: [
    { icon: "plane", title: { en: "By air", gu: "વિમાન માર્ગે", hi: "हवाई मार्ग से" }, text: { en: "Bhavnagar airport is about an hour away by car." } },
    { icon: "train", title: { en: "By train", gu: "ટ્રેન દ્વારા", hi: "रेल से" }, text: { en: "Palitana station is close to the venue. Tell us your train." } },
  ],
  contacts: [
    { name: "Jay Shah", phone: "+919800000005", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Riya Mehta", phone: "+919800000006", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  music: null,
  rsvp: { enabled: true, deadline: "2028-02-01" },
  hashtag: "#DiyaMananSangathe",
  closing: { en: "Your blessings are our greatest gift", gu: "આપના આશીર્વાદ એ જ અમારી અમૂલ્ય ભેટ", hi: "आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है" },
};

export const sampleGharcholu: WeddingData = {
  ...sampleWedding,
  bride: {
    name: { en: "Riya", gu: "રિયા", hi: "रिया" },
    parents: { en: "Smt. Kokilaben & Shri Maheshbhai Patel", gu: "શ્રીમતી કોકિલાબેન અને શ્રી મહેશભાઈ પટેલ", hi: "श्रीमती कोकिलाबेन एवं श्री महेशभाई पटेल" },
    photo: "/templates/velvetbox/couple/bride.webp",
  },
  groom: {
    name: { en: "Neel", gu: "નીલ", hi: "नील" },
    parents: { en: "Smt. Alpaben & Shri Dineshbhai Desai", gu: "શ્રીમતી અલ્પાબેન અને શ્રી દિનેશભાઈ દેસાઈ", hi: "श्रीमती अल्पाबेन एवं श्री दिनेशभाई देसाई" },
    photo: "/templates/velvetbox/couple/groom.webp",
  },
  brideFirst: true,
  date: "2028-02-14",
  city: { en: "Ahmedabad", gu: "અમદાવાદ", hi: "अहमदाबाद" },
  heroImage: null,
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  grandparents: { en: "Smt. Savitaben &\nShri Ambalal Patel", gu: "શ્રીમતી સવિતાબેન અને\nશ્રી અંબાલાલ પટેલ", hi: "श्रीमती सविताबेन एवं\nश्री अंबालाल पटेल" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter, and invite you to bless the couple as they begin their life together.", gu: "અમારી પૌત્રી ચિ. રિયાના શુભ લગ્ન ચિ. નીલ સાથે નિરધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી નવદંપતીને આશીર્વાદ આપશો.", hi: "हमारी पौत्री सौ. रिया का शुभ विवाह चि. नील के साथ होना निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर नवदंपति को आशीर्वाद दें।" },
  welcome: { en: "Our home is ready and our hearts are full. Come, be part of it.", gu: "અમારું આંગણું સજ્જ છે અને હૈયું હરખાય છે. પધારજો.", hi: "हमारा आँगन सजा है और मन हर्षित है। अवश्य पधारें।" },
  story: { en: "Two families from the same pol, and a friendship that began over one plate of undhiyu.", gu: "એક જ પોળના બે પરિવાર, અને ઊંધિયાની એક થાળીથી શરૂ થયેલી દોસ્તી.", hi: "एक ही पोल के दो परिवार, और उंधियू की एक थाली से शुरू हुई दोस्ती।" },
  storyMilestones: [],
  storyPhoto: null,
  events: [
    { id: "g1", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2028-02-12T09:00:00+05:30", endsAt: "2028-02-12T11:30:00+05:30", venue: "Patel Residence", address: "Sarkhej Road, Ahmedabad", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#e9a90f" }], description: {} },
    { id: "g2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-02-12T15:00:00+05:30", endsAt: "2028-02-12T18:00:00+05:30", venue: "Patel Residence", address: "Sarkhej Road, Ahmedabad", mapsUrl: null, dressCode: null, colors: [{ name: "Leaf green", hex: "#1f7a4d" }], description: {} },
    { id: "g3", kind: "garba", name: { en: "Sangeet Garba", gu: "સંગીત ગરબા", hi: "संगीत गरबा" }, startsAt: "2028-02-13T19:00:00+05:30", endsAt: "2028-02-13T23:00:00+05:30", venue: "Shyamal Party Plot", address: "Sarkhej Road, Ahmedabad", mapsUrl: null, dressCode: "chaniya choli and kurta", colors: [{ name: "Rani pink", hex: "#c8246a" }], description: {} },
    { id: "g4", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-02-14T10:00:00+05:30", endsAt: "2028-02-14T13:30:00+05:30", venue: "Shyamal Party Plot", address: "Sarkhej Road, Ahmedabad", mapsUrl: null, dressCode: null, colors: [{ name: "Vermilion", hex: "#be1e1a" }, { name: "Ivory", hex: "#fbf4e6" }], description: {} },
    { id: "g5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2028-02-14T19:00:00+05:30", endsAt: "2028-02-14T22:30:00+05:30", venue: "Shyamal Party Plot", address: "Sarkhej Road, Ahmedabad", mapsUrl: null, dressCode: "festive", colors: [{ name: "Gold", hex: "#d8a73e" }], description: {} },
  ],
  venue: { name: "Shyamal Party Plot", address: "Sarkhej Road, Ahmedabad", mapsUrl: null },
  families: [
    { title: { en: "Patel family", gu: "પટેલ પરિવાર", hi: "पटेल परिवार" }, members: ["Smt. Savitaben & Shri Ambalal Patel", "Smt. Kokilaben & Shri Maheshbhai Patel", "Heena & Ketan Patel"] },
    { title: { en: "Desai family", gu: "દેસાઈ પરિવાર", hi: "देसाई परिवार" }, members: ["Smt. Madhuben & Shri Ratilal Desai", "Smt. Alpaben & Shri Dineshbhai Desai", "Pooja Desai"] },
  ],
  gallery: [1, 2, 3, 4, 5].map((n) => ({ url: `/templates/velvetbox/couple/${n}.webp` })),
  rituals: [
    ["Ganesh Sthapana", "ગણેશ સ્થાપના", "गणेश स्थापना", "Lord Ganesha is welcomed home and asked to remove every obstacle."],
    ["Mandvo", "માંડવો", "मंडवा", "The mandap post is set in the courtyard with prayer."],
    ["Pithi", "પીઠી", "हल्दी", "Turmeric is applied to the bride and groom by the elders."],
    ["Mameru", "મામેરું", "मामेरा", "The maternal uncle arrives with the panetar and gifts."],
    ["Jaan Aagman", "જાન આગમન", "बारात आगमन", "The groom arrives with his family and is welcomed at the door."],
    ["Hasta Melap", "હસ્ત મેળાપ", "हस्त मिलाप", "The hands of the couple are joined."],
    ["Mangal Phera", "મંગળ ફેરા", "मंगल फेरे", "Four rounds around the sacred fire."],
    ["Vidaai", "વિદાય", "विदाई", "The bride takes leave of her family with their blessings."],
  ].map(([en, gu, hi, text]) => ({ title: { en, gu, hi }, native: gu, text: { en: text } })),
  travel: [
    { icon: "plane", title: { en: "By air", gu: "વિમાન માર્ગે", hi: "हवाई मार्ग से" }, text: { en: "Ahmedabad airport is about 40 minutes away by car." } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available inside the party plot." } },
  ],
  contacts: [
    { name: "Ketan Patel", phone: "+919800000007", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Pooja Desai", phone: "+919800000008", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  music: null,
  rsvp: { enabled: true, deadline: "2028-02-01" },
  hashtag: "#RiyaNeNeel",
  closing: { en: "Your blessings are our greatest gift", gu: "આપના આશીર્વાદ એ જ અમારી અમૂલ્ય ભેટ", hi: "आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है" },
};

/** Saptapadi: the sample wedding of the design; its rituals are the seven steps. */
export const sampleSaptapadi: WeddingData = {
  ...sampleGharcholu,
  bride: { name: { en: "Aanya", gu: "આન્યા", hi: "आन्या" }, parents: { en: "Smt. Nita & Shri Rajesh Shah", gu: "શ્રીમતી નીતા અને શ્રી રાજેશ શાહ", hi: "श्रीमती नीता एवं श्री राजेश शाह" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Dev", gu: "દેવ", hi: "देव" }, parents: { en: "Smt. Hetal & Shri Paresh Mehta", gu: "શ્રીમતી હેતલ અને શ્રી પરેશ મહેતા", hi: "श्रीमती हेतल एवं श्री परेश मेहता" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2028-04-22",
  city: { en: "Vadodara", gu: "વડોદરા", hi: "वडोदरा" },
  blessing: "॥ श्री गणेशाय नमः ॥",
  grandparents: { en: "Smt. Kantaben &\nShri Jayantilal Shah", gu: "શ્રીમતી કાંતાબેન અને\nશ્રી જયંતીલાલ શાહ", hi: "श्रीमती कांताबेन एवं\nश्री जयंतीलाल शाह" },
  invitation: { en: "request the honour of your presence as their granddaughter takes the seven steps with Dev around the sacred fire.", gu: "અમારી પૌત્રી ચિ. આન્યા ચિ. દેવ સાથે પવિત્ર અગ્નિની સાક્ષીએ સપ્તપદી લેશે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારશો.", hi: "हमारी पौत्री सौ. आन्या चि. देव के साथ पवित्र अग्नि की साक्षी में सप्तपदी लेगी। इस मंगल अवसर पर आप सपरिवार पधारें।" },
  welcome: { en: "The fire will be lit at dusk. Come and stand with us.", gu: "સંધ્યા સમયે અગ્નિ પ્રગટશે. અમારી સાથે રહેવા પધારજો.", hi: "संध्या के समय अग्नि प्रज्वलित होगी। हमारे साथ रहने पधारिए।" },
  story: { en: "They met on the last bench of a music class and have disagreed about ragas ever since.", gu: "સંગીતના વર્ગની છેલ્લી પાટલી પર મળ્યાં, અને ત્યારથી રાગ વિશે મતભેદ ચાલુ છે.", hi: "संगीत कक्षा की आख़िरी बेंच पर मिले, और तब से रागों पर बहस जारी है।" },
  events: [
    { id: "s1", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-04-20T16:00:00+05:30", endsAt: "2028-04-20T19:00:00+05:30", venue: "Shah Residence", address: "Gotri Road, Vadodara", mapsUrl: null, dressCode: null, colors: [{ name: "Leaf green", hex: "#3f7a46" }], description: {} },
    { id: "s2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2028-04-21T09:00:00+05:30", endsAt: "2028-04-21T11:30:00+05:30", venue: "Shah Residence", address: "Gotri Road, Vadodara", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#e9a90f" }], description: {} },
    { id: "s3", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત સંધ્યા", hi: "संगीत संध्या" }, startsAt: "2028-04-21T19:00:00+05:30", endsAt: "2028-04-21T23:00:00+05:30", venue: "Sayaji Lawns", address: "Gotri Road, Vadodara", mapsUrl: null, dressCode: "festive", colors: [{ name: "Deep plum", hex: "#4a1738" }], description: {} },
    { id: "s4", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-04-22T18:30:00+05:30", endsAt: "2028-04-22T22:30:00+05:30", venue: "Sayaji Lawns", address: "Gotri Road, Vadodara", mapsUrl: null, dressCode: null, colors: [{ name: "Saffron", hex: "#e07b1a" }, { name: "Ivory", hex: "#f9f0dd" }], description: {} },
    { id: "s5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2028-04-23T19:00:00+05:30", endsAt: "2028-04-23T22:30:00+05:30", venue: "Sayaji Lawns", address: "Gotri Road, Vadodara", mapsUrl: null, dressCode: "formal", colors: [{ name: "Brass", hex: "#c99a43" }], description: {} },
  ],
  venue: { name: "Sayaji Lawns", address: "Gotri Road, Vadodara", mapsUrl: null },
  families: [
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Smt. Kantaben & Shri Jayantilal Shah", "Smt. Nita & Shri Rajesh Shah", "Riddhi & Parth Shah"] },
    { title: { en: "Mehta family", gu: "મહેતા પરિવાર", hi: "मेहता परिवार" }, members: ["Smt. Sushilaben & Shri Navinbhai Mehta", "Smt. Hetal & Shri Paresh Mehta", "Krupa Mehta"] },
  ],
  rituals: [
    { title: { en: "First step: nourishment", gu: "પહેલું પગલું: અન્ન", hi: "पहला कदम: अन्न" }, native: "अन्न", text: { en: "May we never lack food, and may we share it with whoever comes to our door.", gu: "અમારા ઘરમાં અન્નની ખોટ ન પડે, અને આંગણે આવેલા સૌ સાથે વહેંચીને જમીએ.", hi: "हमारे घर में अन्न की कमी न हो, और द्वार पर आए हर व्यक्ति के साथ बाँटकर खाएँ।" } },
    { title: { en: "Second step: strength", gu: "બીજું પગલું: બળ", hi: "दूसरा कदम: बल" }, native: "ऊर्जा", text: { en: "May we be strong in body and in mind, and lend each other strength on hard days.", gu: "અમે તન અને મનથી સશક્ત રહીએ, અને કઠિન દિવસોમાં એકબીજાનું બળ બનીએ.", hi: "हम तन और मन से सशक्त रहें, और कठिन दिनों में एक-दूसरे का बल बनें।" } },
    { title: { en: "Third step: prosperity", gu: "ત્રીજું પગલું: સમૃદ્ધિ", hi: "तीसरा कदम: समृद्धि" }, native: "धन", text: { en: "May we earn honestly and spend wisely, and be content with what is ours.", gu: "અમે પ્રામાણિકતાથી કમાઈએ, સમજીને વાપરીએ અને પોતાના હિસ્સામાં સંતોષ રાખીએ.", hi: "हम ईमानदारी से कमाएँ, समझदारी से खर्च करें और अपने हिस्से में संतोष रखें।" } },
    { title: { en: "Fourth step: happiness", gu: "ચોથું પગલું: સુખ", hi: "चौथा कदम: सुख" }, native: "सुख", text: { en: "May our home be a happy one, where both families are honoured.", gu: "અમારું ઘર આનંદથી ભરેલું રહે, અને બંને પરિવારનું માન જળવાય.", hi: "हमारा घर आनंद से भरा रहे, और दोनों परिवारों का सम्मान बना रहे।" } },
    { title: { en: "Fifth step: family", gu: "પાંચમું પગલું: પરિવાર", hi: "पाँचवाँ कदम: परिवार" }, native: "प्रजा", text: { en: "May we care for our elders and raise those who come after us with love.", gu: "અમે વડીલોની સેવા કરીએ અને આવનારી પેઢીને પ્રેમથી ઉછેરીએ.", hi: "हम बड़ों की सेवा करें और आने वाली पीढ़ी को प्रेम से पालें।" } },
    { title: { en: "Sixth step: every season", gu: "છઠ્ઠું પગલું: દરેક ઋતુ", hi: "छठा कदम: हर ऋतु" }, native: "ऋतु", text: { en: "May we stay side by side through every season, in health and in trouble.", gu: "સુખ હોય કે દુઃખ, દરેક ઋતુમાં અમે સાથે રહીએ.", hi: "सुख हो या दुख, हर ऋतु में हम साथ रहें।" } },
    { title: { en: "Seventh step: friendship", gu: "સાતમું પગલું: મૈત્રી", hi: "सातवाँ कदम: मैत्री" }, native: "सख्य", text: { en: "With this step we are friends for life.", gu: "આ પગલા સાથે અમે જીવનભરના મિત્ર બન્યાં.", hi: "इस कदम के साथ हम जीवनभर के मित्र बने।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Vadodara station is about 20 minutes away by car.", gu: "વડોદરા સ્ટેશન કારથી આશરે ૨૦ મિનિટ દૂર છે.", hi: "वडोदरा स्टेशन कार से लगभग 20 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the lawns.", gu: "લૉન ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "लॉन पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Parth Shah", phone: "+919800000009", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Krupa Mehta", phone: "+919800000010", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2028-04-05" },
  hashtag: "#AanyaNeDev",
};

/** Mandvo: the sample wedding of the design; its rituals begin with Ganesh Sthapana and Mandap Muhurat. */
export const sampleMandvo: WeddingData = {
  ...sampleSaptapadi,
  bride: { name: { en: "Dhruvi", gu: "ધ્રુવી", hi: "ध्रुवी" }, parents: { en: "Smt. Jigna & Shri Mahesh Patel", gu: "શ્રીમતી જીજ્ઞા અને શ્રી મહેશ પટેલ", hi: "श्रीमती जिज्ञा एवं श्री महेश पटेल" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Harsh", gu: "હર્ષ", hi: "हर्ष" }, parents: { en: "Smt. Bhavna & Shri Ketan Desai", gu: "શ્રીમતી ભાવના અને શ્રી કેતન દેસાઈ", hi: "श्रीमती भावना एवं श्री केतन देसाई" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2028-12-06",
  city: { en: "Anand", gu: "આણંદ", hi: "आणंद" },
  grandparents: { en: "Smt. Savitaben &\nShri Ramanbhai Patel", gu: "શ્રીમતી સવિતાબેન અને\nશ્રી રમણભાઈ પટેલ", hi: "श्रीमती सविताबेन एवं\nश्री रमणभाई पटेल" },
  invitation: { en: "request the honour of your presence as their granddaughter marries Harsh beneath the mandvo.", gu: "અમારી પૌત્રી ચિ. ધ્રુવી અને ચિ. હર્ષના શુભ લગ્ન અમારા આંગણે રોપાયેલા માંડવે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારશો.", hi: "हमारी पौत्री सौ. ध्रुवी और चि. हर्ष का शुभ विवाह हमारे आँगन के मंडप में होगा। इस मंगल अवसर पर आप सपरिवार पधारें।" },
  welcome: { en: "The mandvo is up and the leaves are tied. Now we wait for you.", gu: "માંડવો રોપાયો, તોરણ બંધાયાં. હવે બસ આપની રાહ છે.", hi: "मंडप सज गया, तोरण बँध गए। अब बस आपकी प्रतीक्षा है।" },
  story: { en: "Neighbours as children, strangers for ten years, and then the same queue at an Anand tea stall.", gu: "બાળપણના પાડોશી, દસ વર્ષ અજાણ્યા, અને પછી આણંદની એક ચાની કીટલી પર એક જ લાઇનમાં.", hi: "बचपन के पड़ोसी, दस साल अनजान, और फिर आणंद की एक चाय की दुकान पर एक ही कतार में।" },
  events: [
    { id: "m1", kind: "custom", name: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, startsAt: "2028-12-04T09:00:00+05:30", endsAt: "2028-12-04T11:00:00+05:30", venue: "Patel Residence", address: "Station Road, Anand", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Leaf green", hex: "#2f7a3d" }], description: {} },
    { id: "m2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-12-04T16:00:00+05:30", endsAt: "2028-12-04T19:00:00+05:30", venue: "Patel Residence", address: "Station Road, Anand", mapsUrl: null, dressCode: null, colors: [{ name: "Parrot green", hex: "#6fae2f" }], description: {} },
    { id: "m3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2028-12-05T09:00:00+05:30", endsAt: "2028-12-05T11:30:00+05:30", venue: "Patel Residence", address: "Station Road, Anand", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "m4", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત સંધ્યા", hi: "संगीत संध्या" }, startsAt: "2028-12-05T19:00:00+05:30", endsAt: "2028-12-05T23:00:00+05:30", venue: "Amrut Baug", address: "Station Road, Anand", mapsUrl: null, dressCode: "festive", colors: [{ name: "Rani pink", hex: "#c2306a" }], description: {} },
    { id: "m5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-12-06T10:00:00+05:30", endsAt: "2028-12-06T14:00:00+05:30", venue: "Amrut Baug", address: "Station Road, Anand", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#f6ecc8" }, { name: "Vermilion", hex: "#c4361c" }], description: {} },
    { id: "m6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2028-12-06T19:00:00+05:30", endsAt: "2028-12-06T22:30:00+05:30", venue: "Amrut Baug", address: "Station Road, Anand", mapsUrl: null, dressCode: "formal", colors: [{ name: "Deep green", hex: "#14452a" }], description: {} },
  ],
  venue: { name: "Amrut Baug", address: "Station Road, Anand", mapsUrl: null },
  families: [
    { title: { en: "Patel family", gu: "પટેલ પરિવાર", hi: "पटेल परिवार" }, members: ["Smt. Savitaben & Shri Ramanbhai Patel", "Smt. Jigna & Shri Mahesh Patel", "Hetvi & Nirav Patel"] },
    { title: { en: "Desai family", gu: "દેસાઈ પરિવાર", hi: "देसाई परिवार" }, members: ["Smt. Manjulaben & Shri Chandubhai Desai", "Smt. Bhavna & Shri Ketan Desai", "Pooja Desai"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed first, so that every ceremony that follows begins without hindrance.", gu: "સૌથી પહેલાં ગણપતિને આવકારીએ, જેથી આગળની દરેક વિધિ નિર્વિઘ્ને પાર પડે.", hi: "सबसे पहले गणपति का स्वागत, ताकि आगे की हर रस्म बिना विघ्न के पूरी हो।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first post of the mandvo is planted and blessed at the chosen hour.", gu: "શુભ ઘડીએ મંડપનો પહેલો સ્તંભ રોપી તેનું પૂજન થાય છે.", hi: "शुभ घड़ी में मंडप का पहला स्तंभ रोपकर उसका पूजन होता है।" } },
    { title: { en: "Grah Shanti", gu: "ગ્રહ શાંતિ", hi: "ग्रह शांति" }, native: "ग्रह शांति", text: { en: "Prayers for peace and good fortune for both families.", gu: "બંને પરિવારની સુખ-શાંતિ માટે પ્રાર્થના.", hi: "दोनों परिवारों की सुख-शांति के लिए प्रार्थना।" } },
    { title: { en: "Mameru", gu: "મામેરું", hi: "मामेरा" }, native: "मामेरा", text: { en: "The mother's brother arrives with gifts and blessings for the bride.", gu: "મોસાળ પક્ષ તરફથી કન્યા માટે ભેટ અને આશીર્વાદ લઈને મામા પધારે છે.", hi: "ननिहाल से मामा कन्या के लिए उपहार और आशीर्वाद लेकर पधारते हैं।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire beneath the mandvo.", gu: "માંડવા નીચે પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "मंडप के नीचे पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Anand junction is about 10 minutes away by car.", gu: "આણંદ જંક્શન કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "आणंद जंक्शन कार से लगभग 10 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available beside the hall.", gu: "હૉલની બાજુમાં પાર્કિંગની વ્યવસ્થા છે.", hi: "हॉल के पास पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Nirav Patel", phone: "+919800000011", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Pooja Desai", phone: "+919800000012", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2028-11-18" },
  hashtag: "#DhruviNoHarsh",
};

/** Kankavati: the sample wedding of the design; its rituals begin with the writing of the first invitation. */
export const sampleKankavati: WeddingData = {
  ...sampleMandvo,
  bride: { name: { en: "Mansi", gu: "માનસી", hi: "मानसी" }, parents: { en: "Smt. Daksha & Shri Bharat Trivedi", gu: "શ્રીમતી દક્ષા અને શ્રી ભરત ત્રિવેદી", hi: "श्रीमती दक्षा एवं श्री भरत त्रिवेदी" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Jaimin", gu: "જૈમિન", hi: "जैमिन" }, parents: { en: "Smt. Rekha & Shri Nilesh Joshi", gu: "શ્રીમતી રેખા અને શ્રી નીલેશ જોશી", hi: "श्रीमती रेखा एवं श्री नीलेश जोशी" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2028-11-28",
  city: { en: "Rajkot", gu: "રાજકોટ", hi: "राजकोट" },
  grandparents: { en: "Smt. Vasantben &\nShri Harilal Trivedi", gu: "શ્રીમતી વસંતબેન અને\nશ્રી હરિલાલ ત્રિવેદી", hi: "श्रीमती वसंतबेन एवं\nश्री हरिलाल त्रिवेदी" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Mansi with Jaimin.", gu: "અમારી પૌત્રી ચિ. માનસીના શુભ લગ્ન ચિ. જૈમિન સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. मानसी का शुभ विवाह चि. जैमिन के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The first kumkum is applied. This invitation now comes to you.", gu: "કંકુ-ચોખા છંટાયા. હવે આ કંકોત્રી આપને આંગણે.", hi: "कुमकुम-अक्षत लग चुके। अब यह निमंत्रण आपके द्वार।" },
  story: { en: "Their mothers swapped recipes for a year before anyone thought of introducing the two of them.", gu: "બંનેની મમ્મીઓ વરસ સુધી રેસિપીની આપ-લે કરતી રહી, પછી કોઈને બંનેની ઓળખાણ કરાવવાનું સૂઝ્યું.", hi: "दोनों की माँएँ साल भर व्यंजन-विधियाँ बाँटती रहीं, तब किसी को दोनों को मिलाने का ख़याल आया।" },
  events: [
    { id: "k1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2028-11-26T09:00:00+05:30", endsAt: "2028-11-26T11:00:00+05:30", venue: "Trivedi Residence", address: "Kalawad Road, Rajkot", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#b32a1c" }], description: {} },
    { id: "k2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-11-26T16:00:00+05:30", endsAt: "2028-11-26T19:00:00+05:30", venue: "Trivedi Residence", address: "Kalawad Road, Rajkot", mapsUrl: null, dressCode: null, colors: [{ name: "Henna green", hex: "#5f7d2a" }], description: {} },
    { id: "k3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2028-11-27T09:00:00+05:30", endsAt: "2028-11-27T11:30:00+05:30", venue: "Trivedi Residence", address: "Kalawad Road, Rajkot", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "k4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2028-11-27T19:30:00+05:30", endsAt: "2028-11-27T23:30:00+05:30", venue: "Raj Mahal Party Plot", address: "Kalawad Road, Rajkot", mapsUrl: null, dressCode: "festive", colors: [{ name: "Rani pink", hex: "#c2306a" }], description: {} },
    { id: "k5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-11-28T11:00:00+05:30", endsAt: "2028-11-28T15:00:00+05:30", venue: "Raj Mahal Party Plot", address: "Kalawad Road, Rajkot", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#f4e8c8" }, { name: "Maroon", hex: "#6d1a14" }], description: {} },
    { id: "k6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2028-11-28T19:00:00+05:30", endsAt: "2028-11-28T22:30:00+05:30", venue: "Raj Mahal Party Plot", address: "Kalawad Road, Rajkot", mapsUrl: null, dressCode: "formal", colors: [{ name: "Brass", hex: "#c99a43" }], description: {} },
  ],
  venue: { name: "Raj Mahal Party Plot", address: "Kalawad Road, Rajkot", mapsUrl: null },
  families: [
    { title: { en: "Trivedi family", gu: "ત્રિવેદી પરિવાર", hi: "त्रिवेदी परिवार" }, members: ["Smt. Vasantben & Shri Harilal Trivedi", "Smt. Daksha & Shri Bharat Trivedi", "Nidhi & Jay Trivedi"] },
    { title: { en: "Joshi family", gu: "જોશી પરિવાર", hi: "जोशी परिवार" }, members: ["Smt. Kusumben & Shri Prabhudas Joshi", "Smt. Rekha & Shri Nilesh Joshi", "Riya Joshi"] },
  ],
  rituals: [
    { title: { en: "Kankotri Lekhan", gu: "કંકોત્રી લેખન", hi: "निमंत्रण लेखन" }, native: "कंकोत्री लेखन", text: { en: "The first invitation is marked with kumkum and rice and offered to Ganesha.", gu: "પહેલી કંકોત્રી પર કંકુ-ચોખા છાંટી ગણપતિને અર્પણ કરવામાં આવે છે.", hi: "पहले निमंत्रण पर कुमकुम-अक्षत लगाकर गणपति को अर्पित किया जाता है।" } },
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mameru", gu: "મામેરું", hi: "मामेरा" }, native: "मामेरा", text: { en: "The mother's brother arrives with gifts and blessings for the bride.", gu: "મોસાળ પક્ષ તરફથી કન્યા માટે ભેટ અને આશીર્વાદ લઈને મામા પધારે છે.", hi: "ननिहाल से मामा कन्या के लिए उपहार और आशीर्वाद लेकर पधारते हैं।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Rajkot junction is about 20 minutes away by car.", gu: "રાજકોટ જંક્શન કારથી આશરે ૨૦ મિનિટ દૂર છે.", hi: "राजकोट जंक्शन कार से लगभग 20 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Jay Trivedi", phone: "+919800000013", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Riya Joshi", phone: "+919800000014", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2028-11-10" },
  hashtag: "#MansiNoJaimin",
};

/** Varghodo: the sample wedding of the design; the groom's procession is one of its celebrations. */
export const sampleVarghodo: WeddingData = {
  ...sampleKankavati,
  bride: { name: { en: "Riddhi", gu: "રિદ્ધિ", hi: "रिद्धि" }, parents: { en: "Smt. Hetal & Shri Mehul Desai", gu: "શ્રીમતી હેતલ અને શ્રી મેહુલ દેસાઈ", hi: "श्रीमती हेतल एवं श्री मेहुल देसाई" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Parth", gu: "પાર્થ", hi: "पार्थ" }, parents: { en: "Smt. Bina & Shri Ashok Shah", gu: "શ્રીમતી બીના અને શ્રી અશોક શાહ", hi: "श्रीमती बीना एवं श्री अशोक शाह" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2028-12-12",
  city: { en: "Vadodara", gu: "વડોદરા", hi: "वडोदरा" },
  grandparents: { en: "Smt. Kantaben &\nShri Ramanlal Desai", gu: "શ્રીમતી કાંતાબેન અને\nશ્રી રમણલાલ દેસાઈ", hi: "श्रीमती कांताबेन एवं\nश्री रमणलाल देसाई" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Riddhi with Parth.", gu: "અમારી પૌત્રી ચિ. રિદ્ધિના શુભ લગ્ન ચિ. પાર્થ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. रिद्धि का शुभ विवाह चि. पार्थ के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The drum has started. Come and walk with us.", gu: "ઢોલ વાગ્યો છે. આવો, અમારી સાથે જોડાવ.", hi: "ढोल बज उठा है। आइए, हमारे साथ चलिए।" },
  story: { en: "They met at a cousin's procession, where neither of them knew the steps and both danced anyway.", gu: "એક પિતરાઈના વરઘોડામાં બંને મળ્યાં, જ્યાં કોઈને સ્ટેપ આવડતા નહોતાં તોય બંને નાચ્યાં.", hi: "एक चचेरे भाई की बारात में दोनों मिले, जहाँ किसी को क़दम नहीं आते थे, फिर भी दोनों नाचे।" },
  events: [
    { id: "v1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2028-12-10T09:00:00+05:30", endsAt: "2028-12-10T11:00:00+05:30", venue: "Desai Residence", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "v2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-12-10T16:00:00+05:30", endsAt: "2028-12-10T19:00:00+05:30", venue: "Desai Residence", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: null, colors: [{ name: "Henna green", hex: "#5f7d2a" }], description: {} },
    { id: "v3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2028-12-11T09:00:00+05:30", endsAt: "2028-12-11T11:30:00+05:30", venue: "Desai Residence", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "v4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2028-12-11T19:30:00+05:30", endsAt: "2028-12-11T23:30:00+05:30", venue: "Shreeji Farm", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: "festive", colors: [{ name: "Rose", hex: "#dd4f7c" }], description: {} },
    { id: "v5", kind: "custom", name: { en: "Varghodo", gu: "વરઘોડો", hi: "बारात" }, startsAt: "2028-12-12T09:30:00+05:30", endsAt: "2028-12-12T11:00:00+05:30", venue: "Shah Residence", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: "safa and festive", colors: [{ name: "Saffron", hex: "#ee8a1c" }], description: {} },
    { id: "v6", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-12-12T11:30:00+05:30", endsAt: "2028-12-12T15:00:00+05:30", venue: "Shreeji Farm", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#f8f1e2" }, { name: "Maroon", hex: "#6e1420" }], description: {} },
    { id: "v7", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2028-12-12T19:00:00+05:30", endsAt: "2028-12-12T22:30:00+05:30", venue: "Shreeji Farm", address: "Sama-Savli Road, Vadodara", mapsUrl: null, dressCode: "formal", colors: [{ name: "Night blue", hex: "#1b2457" }], description: {} },
  ],
  venue: { name: "Shreeji Farm", address: "Sama-Savli Road, Vadodara", mapsUrl: null },
  families: [
    { title: { en: "Desai family", gu: "દેસાઈ પરિવાર", hi: "देसाई परिवार" }, members: ["Smt. Kantaben & Shri Ramanlal Desai", "Smt. Hetal & Shri Mehul Desai", "Krupa & Dhaval Desai"] },
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Smt. Savitaben & Shri Mansukhlal Shah", "Smt. Bina & Shri Ashok Shah", "Pooja Shah"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Jaan Prasthan", gu: "જાન પ્રસ્થાન", hi: "बारात प्रस्थान" }, native: "वर यात्रा", text: { en: "The groom sets out on the mare, with drum and shehnai.", gu: "ઢોલ અને શરણાઈ સાથે વરરાજા ઘોડીએ ચડે છે.", hi: "ढोल और शहनाई के साथ दूल्हा घोड़ी पर चढ़ता है।" } },
    { title: { en: "Pokhvu", gu: "પોંખવું", hi: "द्वार पूजा" }, native: "पोंखणुं", text: { en: "The bride's mother welcomes the groom at the door.", gu: "કન્યાની માતા વરરાજાને બારણે પોંખે છે.", hi: "कन्या की माँ द्वार पर दूल्हे का स्वागत करती हैं।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Vadodara junction is about 25 minutes away by car.", gu: "વડોદરા જંક્શન કારથી આશરે ૨૫ મિનિટ દૂર છે.", hi: "वडोदरा जंक्शन कार से लगभग 25 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the farm.", gu: "ફાર્મ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "फ़ार्म पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Dhaval Desai", phone: "+919800000015", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Pooja Shah", phone: "+919800000016", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2028-11-25" },
  hashtag: "#ParthNiJaan",
};

/** Mameru: the sample wedding of the design; the gifts of the mother's brother have their own day. */
export const sampleMameru: WeddingData = {
  ...sampleVarghodo,
  bride: { name: { en: "Krisha", gu: "ક્રિશા", hi: "क्रिशा" }, parents: { en: "Smt. Jalpa & Shri Ketan Bhatt", gu: "શ્રીમતી જલ્પા અને શ્રી કેતન ભટ્ટ", hi: "श्रीमती जल्पा एवं श्री केतन भट्ट" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Dev", gu: "દેવ", hi: "देव" }, parents: { en: "Smt. Nisha & Shri Hiren Pandya", gu: "શ્રીમતી નિશા અને શ્રી હિરેન પંડ્યા", hi: "श्रीमती निशा एवं श्री हिरेन पंड्या" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-01-22",
  city: { en: "Bhavnagar", gu: "ભાવનગર", hi: "भावनगर" },
  grandparents: { en: "Smt. Shardaben &\nShri Jayantilal Bhatt", gu: "શ્રીમતી શારદાબેન અને\nશ્રી જયંતિલાલ ભટ્ટ", hi: "श्रीमती शारदाबेन एवं\nश्री जयंतिलाल भट्ट" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Krisha with Dev.", gu: "અમારી પૌત્રી ચિ. ક્રિશાના શુભ લગ્ન ચિ. દેવ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. क्रिशा का शुभ विवाह चि. देव के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "Mama is on the way, and the trunk is full.", gu: "મામા આવી રહ્યા છે, અને પટારો ભરેલો છે.", hi: "मामा आ रहे हैं, और पिटारा भरा है।" },
  story: { en: "Their grandmothers met at a bangle stall and had settled the matter before either of them was told.", gu: "બંનેની દાદીઓ બંગડીની દુકાને મળી, અને બંનેને કહે તે પહેલાં વાત પાકી કરી નાખી.", hi: "दोनों की दादियाँ चूड़ी की दुकान पर मिलीं, और दोनों को बताने से पहले बात पक्की कर ली।" },
  events: [
    { id: "u1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-01-20T09:00:00+05:30", endsAt: "2029-01-20T11:00:00+05:30", venue: "Bhatt Residence", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "u2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-01-20T16:00:00+05:30", endsAt: "2029-01-20T19:00:00+05:30", venue: "Bhatt Residence", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: null, colors: [{ name: "Parrot green", hex: "#2f8a3c" }], description: {} },
    { id: "u3", kind: "custom", name: { en: "Mameru", gu: "મામેરું", hi: "मामेरा" }, startsAt: "2029-01-21T10:00:00+05:30", endsAt: "2029-01-21T12:30:00+05:30", venue: "Bhatt Residence", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "sari and safa", colors: [{ name: "Rani pink", hex: "#a81a5b" }, { name: "Green", hex: "#0f6b47" }], description: {} },
    { id: "u4", kind: "sangeet", name: { en: "Sangeet", gu: "સંગીત સંધ્યા", hi: "संगीत संध्या" }, startsAt: "2029-01-21T19:30:00+05:30", endsAt: "2029-01-21T23:00:00+05:30", venue: "Shubham Party Plot", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }], description: {} },
    { id: "u5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-01-22T10:30:00+05:30", endsAt: "2029-01-22T14:00:00+05:30", venue: "Shubham Party Plot", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: null, colors: [{ name: "Ivory", hex: "#f8f1e2" }, { name: "Red", hex: "#c0301f" }], description: {} },
    { id: "u6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-01-22T19:00:00+05:30", endsAt: "2029-01-22T22:30:00+05:30", venue: "Shubham Party Plot", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "formal", colors: [{ name: "Gold", hex: "#bf953d" }], description: {} },
  ],
  venue: { name: "Shubham Party Plot", address: "Waghawadi Road, Bhavnagar", mapsUrl: null },
  families: [
    { title: { en: "Bhatt family", gu: "ભટ્ટ પરિવાર", hi: "भट्ट परिवार" }, members: ["Smt. Shardaben & Shri Jayantilal Bhatt", "Smt. Jalpa & Shri Ketan Bhatt", "Mira & Om Bhatt"] },
    { title: { en: "Mosal family", gu: "મોસાળ પરિવાર", hi: "ननिहाल परिवार" }, members: ["Smt. Kokilaben & Shri Dhirajlal Joshi", "Smt. Sonal & Shri Vipul Joshi"] },
    { title: { en: "Pandya family", gu: "પંડ્યા પરિવાર", hi: "पंड्या परिवार" }, members: ["Smt. Nisha & Shri Hiren Pandya", "Kavya Pandya"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Matli", gu: "માટલી", hi: "माटली" }, native: "घट स्थापना", text: { en: "Painted pots of sweets are kept for blessing.", gu: "મીઠાઈ ભરેલી શણગારેલી માટલી શુકન માટે મૂકાય છે.", hi: "मिठाई से भरी सजी हुई मटकी शगुन के लिए रखी जाती है।" } },
    { title: { en: "Mameru", gu: "મામેરું", hi: "मामेरा" }, native: "मामेरा", text: { en: "The mother's brother arrives with saris, gifts and blessings.", gu: "મોસાળ પક્ષ તરફથી પાનેતર, ભેટ અને આશીર્વાદ લઈને મામા પધારે છે.", hi: "ननिहाल से मामा साड़ी, उपहार और आशीर्वाद लेकर पधारते हैं।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Bhavnagar terminus is about 15 minutes away by car.", gu: "ભાવનગર ટર્મિનસ કારથી આશરે ૧૫ મિનિટ દૂર છે.", hi: "भावनगर टर्मिनस कार से लगभग 15 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Om Bhatt", phone: "+919800000017", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Kavya Pandya", phone: "+919800000018", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-01-05" },
  hashtag: "#KrishaNeDev",
};

/** Mehndi: the sample wedding of the design. */
export const sampleMehndi: WeddingData = {
  ...sampleMameru,
  bride: { name: { en: "Tanvi", gu: "તન્વી", hi: "तन्वी" }, parents: { en: "Smt. Amisha & Shri Rajesh Mehta", gu: "શ્રીમતી અમિષા અને શ્રી રાજેશ મહેતા", hi: "श्रीमती अमिषा एवं श्री राजेश मेहता" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Neel", gu: "નીલ", hi: "नील" }, parents: { en: "Smt. Falguni & Shri Sanjay Vora", gu: "શ્રીમતી ફાલ્ગુની અને શ્રી સંજય વોરા", hi: "श्रीमती फाल्गुनी एवं श्री संजय वोरा" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-02-14",
  city: { en: "Jamnagar", gu: "જામનગર", hi: "जामनगर" },
  grandparents: { en: "Smt. Pushpaben &\nShri Kantilal Mehta", gu: "શ્રીમતી પુષ્પાબેન અને\nશ્રી કાંતિલાલ મહેતા", hi: "श्रीमती पुष्पाबेन एवं\nश्री कांतिलाल मेहता" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Tanvi with Neel.", gu: "અમારી પૌત્રી ચિ. તન્વીના શુભ લગ્ન ચિ. નીલ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. तन्वी का शुभ विवाह चि. नील के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The henna is mixed and the songs have begun.", gu: "મહેંદી પલળી ગઈ છે અને ગીતો શરૂ થઈ ગયાં છે.", hi: "मेहंदी घुल चुकी है और गीत शुरू हो गए हैं।" },
  story: { en: "Neel still says he found his initial in under a minute. Tanvi says it was nearer ten.", gu: "નીલ કહે છે કે એક મિનિટમાં પોતાનો અક્ષર શોધી લીધો. તન્વી કહે છે કે દસ મિનિટ લાગી હતી.", hi: "नील कहता है कि उसने एक मिनट में अपना अक्षर ढूँढ लिया। तन्वी कहती है कि दस मिनट लगे थे।" },
  events: [
    { id: "h1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-02-12T09:00:00+05:30", endsAt: "2029-02-12T11:00:00+05:30", venue: "Mehta Residence", address: "Park Colony, Jamnagar", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "h2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-02-12T15:00:00+05:30", endsAt: "2029-02-12T19:00:00+05:30", venue: "Mehta Residence", address: "Park Colony, Jamnagar", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Henna green", hex: "#5f7d2a" }, { name: "Mustard", hex: "#d9a21f" }], description: {} },
    { id: "h3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-02-13T09:00:00+05:30", endsAt: "2029-02-13T11:30:00+05:30", venue: "Mehta Residence", address: "Park Colony, Jamnagar", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "h4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-02-13T19:30:00+05:30", endsAt: "2029-02-13T23:30:00+05:30", venue: "Lotus Party Plot", address: "Park Colony, Jamnagar", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }], description: {} },
    { id: "h5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-02-14T10:00:00+05:30", endsAt: "2029-02-14T14:00:00+05:30", venue: "Lotus Party Plot", address: "Park Colony, Jamnagar", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#f8f1e2" }, { name: "Henna", hex: "#7a2e14" }], description: {} },
    { id: "h6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-02-14T19:00:00+05:30", endsAt: "2029-02-14T22:30:00+05:30", venue: "Lotus Party Plot", address: "Park Colony, Jamnagar", mapsUrl: null, dressCode: "formal", colors: [{ name: "Gold", hex: "#b8872f" }], description: {} },
  ],
  venue: { name: "Lotus Party Plot", address: "Park Colony, Jamnagar", mapsUrl: null },
  families: [
    { title: { en: "Mehta family", gu: "મહેતા પરિવાર", hi: "मेहता परिवार" }, members: ["Smt. Pushpaben & Shri Kantilal Mehta", "Smt. Amisha & Shri Rajesh Mehta", "Hiral & Jigar Mehta"] },
    { title: { en: "Vora family", gu: "વોરા પરિવાર", hi: "वोरा परिवार" }, members: ["Smt. Lilaben & Shri Chandulal Vora", "Smt. Falguni & Shri Sanjay Vora", "Disha Vora"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, native: "मेहंदी", text: { en: "Henna is drawn on the bride's hands, with the groom's initial hidden in it.", gu: "કન્યાના હાથમાં મહેંદી મૂકાય છે, તેમાં વરનો પહેલો અક્ષર સંતાડેલો હોય છે.", hi: "वधू के हाथों में मेहंदी रचाई जाती है, जिसमें वर का पहला अक्षर छिपा होता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Jamnagar station is about 15 minutes away by car.", gu: "જામનગર સ્ટેશન કારથી આશરે ૧૫ મિનિટ દૂર છે.", hi: "जामनगर स्टेशन कार से लगभग 15 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Jigar Mehta", phone: "+919800000019", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Disha Vora", phone: "+919800000020", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-01-28" },
  hashtag: "#NeelNiTanvi",
};

/** Pithi: the sample wedding of the design. */
export const samplePithi: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Hetvi", gu: "હેત્વી", hi: "हेत्वी" }, parents: { en: "Smt. Bhavna & Shri Nilesh Naik", gu: "શ્રીમતી ભાવના અને શ્રી નિલેશ નાયક", hi: "श्रीमती भावना एवं श्री निलेश नायक" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Parth", gu: "પાર્થ", hi: "पार्थ" }, parents: { en: "Smt. Rekha & Shri Ashok Desai", gu: "શ્રીમતી રેખા અને શ્રી અશોક દેસાઈ", hi: "श्रीमती रेखा एवं श्री अशोक देसाई" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-02-18",
  city: { en: "Navsari", gu: "નવસારી", hi: "नवसारी" },
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  storyMilestones: [],
  storyPhoto: null,
  closing: { en: "Come, colour our days with your blessings", gu: "આપના આશીર્વાદના રંગે અમારો પ્રસંગ દીપાવવા પધારો", hi: "अपने आशीर्वाद के रंग से हमारा उत्सव सजाने पधारें" },
  grandparents: { en: "Smt. Kantaben &\nShri Maganlal Naik", gu: "શ્રીમતી કાંતાબેન અને\nશ્રી મગનલાલ નાયક", hi: "श्रीमती कांताबेन एवं\nश्री मगनलाल नायक" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Hetvi with Parth.", gu: "અમારી પૌત્રી ચિ. હેત્વીના શુભ લગ્ન ચિ. પાર્થ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. हेत्वी का शुभ विवाह चि. पार्थ के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The turmeric is ground, the marigolds are strung and the house is waiting for you.", gu: "હળદર વટાઈ ગઈ છે, ગલગોટાના હાર બંધાઈ ગયા છે અને ઘર આપની રાહ જુએ છે.", hi: "हल्दी पिस चुकी है, गेंदे की लड़ियाँ सज गई हैं और घर आपकी राह देख रहा है।" },
  story: { en: "They met at a cousin's pithi, where Parth was caught with more turmeric on him than the groom.", gu: "બંનેની પહેલી મુલાકાત એક પિતરાઈની પીઠીમાં થઈ, જ્યાં વરરાજા કરતાં પાર્થ પર વધારે પીઠી લાગી હતી.", hi: "दोनों पहली बार एक रिश्तेदार की हल्दी में मिले, जहाँ दूल्हे से ज़्यादा हल्दी पार्थ पर लगी थी।" },
  events: [
    { id: "p1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-02-16T09:00:00+05:30", endsAt: "2029-02-16T11:00:00+05:30", venue: "Naik Residence", address: "Lunsikui, Navsari", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "p2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-02-17T09:00:00+05:30", endsAt: "2029-02-17T11:30:00+05:30", venue: "Naik Residence", address: "Lunsikui, Navsari", mapsUrl: null, dressCode: "shades of yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }, { name: "Marigold", hex: "#e8780c" }], description: { en: "Wear something that does not mind a little yellow." } },
    { id: "p3", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-02-17T15:00:00+05:30", endsAt: "2029-02-17T18:00:00+05:30", venue: "Naik Residence", address: "Lunsikui, Navsari", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Leaf green", hex: "#3f7d28" }], description: {} },
    { id: "p4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-02-17T19:30:00+05:30", endsAt: "2029-02-17T23:30:00+05:30", venue: "Sayaji Party Plot", address: "Station Road, Navsari", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }], description: {} },
    { id: "p5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-02-18T10:00:00+05:30", endsAt: "2029-02-18T14:00:00+05:30", venue: "Sayaji Party Plot", address: "Station Road, Navsari", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#fff3d4" }, { name: "Brass", hex: "#b8862b" }], description: {} },
    { id: "p6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-02-18T19:00:00+05:30", endsAt: "2029-02-18T22:30:00+05:30", venue: "Sayaji Party Plot", address: "Station Road, Navsari", mapsUrl: null, dressCode: "formal", colors: [{ name: "Gold", hex: "#b8862b" }], description: {} },
  ],
  venue: { name: "Sayaji Party Plot", address: "Station Road, Navsari", mapsUrl: null },
  families: [
    { title: { en: "Naik family", gu: "નાયક પરિવાર", hi: "नायक परिवार" }, members: ["Smt. Kantaben & Shri Maganlal Naik", "Smt. Bhavna & Shri Nilesh Naik", "Krupa & Jay Naik"] },
    { title: { en: "Desai family", gu: "દેસાઈ પરિવાર", hi: "देसाई परिवार" }, members: ["Smt. Savitaben & Shri Ramanbhai Desai", "Smt. Rekha & Shri Ashok Desai", "Mansi Desai"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first pole of the mandap is blessed and set up.", gu: "મંડપનો માણેકસ્તંભ પૂજીને રોપવામાં આવે છે.", hi: "मंडप का पहला स्तंभ पूजन के साथ स्थापित होता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Elders and cousins apply turmeric paste with songs and laughter, for a glow and for protection.", gu: "ગીતો અને હાસ્ય સાથે વડીલો અને ભાઈ-બહેનો પીઠી ચોળે છે.", hi: "गीतों और हँसी के साथ बड़े और भाई-बहन हल्दी लगाते हैं।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Navsari station is about 10 minutes away by car.", gu: "નવસારી સ્ટેશન કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "नवसारी स्टेशन कार से लगभग 10 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Jay Naik", phone: "+919800000021", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Mansi Desai", phone: "+919800000022", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-02-01" },
  hashtag: "#ParthNiHetvi",
};

/** Mor: the sample wedding of the design. */
export const sampleMor: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Urvi", gu: "ઉર્વી", hi: "उर्वी" }, parents: { en: "Smt. Hetal & Shri Bharat Kacharola", gu: "શ્રીમતી હેતલ અને શ્રી ભરત કાચરોલા", hi: "श्रीमती हेतल एवं श्री भरत काचरोला" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Devarsh", gu: "દેવર્ષ", hi: "देवर्ष" }, parents: { en: "Smt. Jalpa & Shri Ashok Adroja", gu: "શ્રીમતી જલ્પા અને શ્રી અશોક અદ્રોજા", hi: "श्रीमती जल्पा एवं श्री अशोक अदरोजा" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-05-11",
  city: { en: "Morbi", gu: "મોરબી", hi: "मोरबी" },
  blessing: "मङ्गलम् भगवान् विष्णुः मङ्गलं गरुडध्वजः ।\nमङ्गलम् पुण्डरीकाक्षो मङ्गलायतनो हरिः ॥",
  grandparents: { en: "Smt. Kantaben &\nShri Mohanlal Kacharola", gu: "શ્રીમતી કાંતાબેન અને\nશ્રી મોહનલાલ કાચરોલા", hi: "श्रीमती कांताबेन एवं\nश्री मोहनलाल काचरोला" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Urvi with Devarsh.", gu: "અમારી પૌત્રી ચિ. ઉર્વીના શુભ લગ્ન ચિ. દેવર્ષ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. उर्वी का शुभ विवाह चि. देवर्ष के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The first rain has not come yet, but our peacocks are already dancing.", gu: "પહેલો વરસાદ હજી નથી આવ્યો, પણ અમારા મોર અત્યારથી જ નાચવા લાગ્યા છે.", hi: "पहली बारिश अभी नहीं आई, पर हमारे मोर अभी से नाचने लगे हैं।" },
  story: { en: "They met on a terrace in Morbi at Uttarayan. Urvi cut his kite, and Devarsh has been following her string ever since.", gu: "ઉત્તરાયણે મોરબીની એક અગાશી પર બંને મળ્યાં. ઉર્વીએ એનો પતંગ કાપ્યો, અને ત્યારથી દેવર્ષ એની દોર પાછળ છે.", hi: "उत्तरायण पर मोरबी की एक छत पर दोनों मिले। उर्वी ने उसकी पतंग काटी, और तब से देवर्ष उसकी डोर के पीछे है।" },
  events: [
    { id: "o1", kind: "custom", name: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, startsAt: "2029-05-09T09:00:00+05:30", endsAt: "2029-05-09T11:00:00+05:30", venue: "Kacharola Residence", address: "Ravapar Road, Morbi", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0304f" }], description: {} },
    { id: "o2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-05-09T16:00:00+05:30", endsAt: "2029-05-09T19:00:00+05:30", venue: "Kacharola Residence", address: "Ravapar Road, Morbi", mapsUrl: null, dressCode: "emerald green", colors: [{ name: "Emerald", hex: "#0f6b52" }], description: {} },
    { id: "o3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-05-10T09:00:00+05:30", endsAt: "2029-05-10T11:30:00+05:30", venue: "Kacharola Residence", address: "Ravapar Road, Morbi", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "o4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-05-10T19:30:00+05:30", endsAt: "2029-05-10T23:30:00+05:30", venue: "Mayur Party Plot", address: "Sanala Road, Morbi", mapsUrl: null, dressCode: "peacock shades", colors: [{ name: "Peacock blue", hex: "#0b4f6c" }, { name: "Teal", hex: "#0f8a8f" }], description: {} },
    { id: "o5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-05-11T09:30:00+05:30", endsAt: "2029-05-11T13:30:00+05:30", venue: "Mayur Party Plot", address: "Sanala Road, Morbi", mapsUrl: null, dressCode: null, colors: [{ name: "Ivory", hex: "#fbf5e6" }, { name: "Gold", hex: "#b8903a" }], description: {} },
    { id: "o6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-05-11T19:00:00+05:30", endsAt: "2029-05-11T22:30:00+05:30", venue: "Mayur Party Plot", address: "Sanala Road, Morbi", mapsUrl: null, dressCode: "formal", colors: [{ name: "Royal blue", hex: "#14459c" }], description: {} },
  ],
  venue: { name: "Mayur Party Plot", address: "Sanala Road, Morbi", mapsUrl: null },
  families: [
    { title: { en: "Kacharola family", gu: "કાચરોલા પરિવાર", hi: "काचरोला परिवार" }, members: ["Smt. Kantaben & Shri Mohanlal Kacharola", "Smt. Hetal & Shri Bharat Kacharola", "Mira & Jay Kacharola"] },
    { title: { en: "Adroja family", gu: "અદ્રોજા પરિવાર", hi: "अदरोजा परिवार" }, members: ["Smt. Savitaben & Shri Jivraj Adroja", "Smt. Jalpa & Shri Ashok Adroja", "Kinjal Adroja"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "स्तंभ रोपण", text: { en: "The first post of the wedding pavilion is set in the ground with prayers.", gu: "પૂજા સાથે લગ્ન મંડપનો પહેલો સ્થંભ રોપાય છે.", hi: "पूजा के साथ विवाह मंडप का पहला स्तंभ रोपा जाता है।" } },
    { title: { en: "Mameru", gu: "મામેરું", hi: "मायरा" }, native: "मायरा", text: { en: "The bride's maternal uncle arrives with saris, jewellery and sweets.", gu: "કન્યાના મામા સાડી, ઘરેણાં અને મીઠાઈ લઈને આવે છે.", hi: "वधू के मामा साड़ी, गहने और मिठाई लेकर आते हैं।" } },
    { title: { en: "Jaan", gu: "જાન આગમન", hi: "बारात" }, native: "बारात", text: { en: "The groom's procession arrives and is welcomed at the door.", gu: "વરરાજાની જાન આવે છે અને બારણે સ્વાગત થાય છે.", hi: "वर की बारात आती है और द्वार पर स्वागत होता है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Wankaner Junction is about 40 minutes away by car.", gu: "વાંકાનેર જંક્શન કારથી આશરે ૪૦ મિનિટ દૂર છે.", hi: "वांकानेर जंक्शन कार से लगभग 40 मिनट दूर है।" } },
    { icon: "plane", title: { en: "By air", gu: "હવાઈ માર્ગે", hi: "हवाई मार्ग से" }, text: { en: "Rajkot airport is about an hour and a half away by car.", gu: "રાજકોટ એરપોર્ટ કારથી આશરે દોઢ કલાક દૂર છે.", hi: "राजकोट हवाई अड्डा कार से लगभग डेढ़ घंटा दूर है।" } },
  ],
  contacts: [
    { name: "Jay Kacharola", phone: "+919800000029", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Kinjal Adroja", phone: "+919800000030", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-04-25" },
  hashtag: "#UrviNoMor",
};

/** Diva: the sample wedding of the design. */
export const sampleDiva: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Dhruvi", gu: "ધ્રુવી", hi: "ध्रुवी" }, parents: { en: "Smt. Hetal & Shri Bhavesh Raval", gu: "શ્રીમતી હેતલ અને શ્રી ભાવેશ રાવલ", hi: "श्रीमती हेतल एवं श्री भावेश रावल" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Harsh", gu: "હર્ષ", hi: "हर्ष" }, parents: { en: "Smt. Jagruti & Shri Nilesh Joshi", gu: "શ્રીમતી જાગૃતિ અને શ્રી નિલેશ જોશી", hi: "श्रीमती जागृति एवं श्री निलेश जोशी" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-11-24",
  city: { en: "Junagadh", gu: "જૂનાગઢ", hi: "जूनागढ़" },
  grandparents: { en: "Smt. Kantaben &\nShri Manubhai Raval", gu: "શ્રીમતી કાન્તાબેન અને\nશ્રી મનુભાઈ રાવલ", hi: "श्रीमती कांताबेन एवं\nश्री मनुभाई रावल" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Dhruvi with Harsh.", gu: "અમારી પૌત્રી ચિ. ધ્રુવીના શુભ લગ્ન ચિ. હર્ષ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. ध्रुवी का शुभ विवाह चि. हर्ष के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The lamps are filled and the courtyard is ready.", gu: "દીવામાં તેલ પુરાઈ ગયું છે અને આંગણું તૈયાર છે.", hi: "दीयों में तेल भर दिया गया है और आँगन तैयार है।" },
  story: { en: "They met on a Diwali evening, when the lights went out and only the lamps were left.", gu: "દિવાળીની એક સાંજે લાઇટ ગઈ અને માત્ર દીવા રહ્યા, ત્યારે બંને પહેલી વાર મળ્યા.", hi: "दिवाली की एक शाम बिजली चली गई और बस दीये रह गए, तभी दोनों पहली बार मिले।" },
  events: [
    { id: "d1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-11-22T09:00:00+05:30", endsAt: "2029-11-22T11:00:00+05:30", venue: "Raval Residence", address: "Moti Baug Road, Junagadh", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "d2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-11-22T15:00:00+05:30", endsAt: "2029-11-22T19:00:00+05:30", venue: "Raval Residence", address: "Moti Baug Road, Junagadh", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Henna green", hex: "#5f7d2a" }], description: {} },
    { id: "d3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-11-23T09:00:00+05:30", endsAt: "2029-11-23T11:30:00+05:30", venue: "Raval Residence", address: "Moti Baug Road, Junagadh", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "d4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-11-23T19:30:00+05:30", endsAt: "2029-11-23T23:30:00+05:30", venue: "Girnar Party Plot", address: "Bhavnath Road, Junagadh", mapsUrl: null, dressCode: "festive", colors: [{ name: "Saffron", hex: "#ee8a1c" }], description: {} },
    { id: "d5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-11-24T16:00:00+05:30", endsAt: "2029-11-24T19:00:00+05:30", venue: "Girnar Party Plot", address: "Bhavnath Road, Junagadh", mapsUrl: null, dressCode: null, colors: [{ name: "Terracotta", hex: "#b45231" }, { name: "Lamp gold", hex: "#ffc85c" }], description: {} },
    { id: "d6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-11-24T19:30:00+05:30", endsAt: "2029-11-24T23:00:00+05:30", venue: "Girnar Party Plot", address: "Bhavnath Road, Junagadh", mapsUrl: null, dressCode: "formal", colors: [{ name: "Indigo", hex: "#33246a" }], description: {} },
  ],
  venue: { name: "Girnar Party Plot", address: "Bhavnath Road, Junagadh", mapsUrl: null },
  families: [
    { title: { en: "Raval family", gu: "રાવલ પરિવાર", hi: "रावल परिवार" }, members: ["Smt. Kantaben & Shri Manubhai Raval", "Smt. Hetal & Shri Bhavesh Raval", "Krunal & Pooja Raval"] },
    { title: { en: "Joshi family", gu: "જોશી પરિવાર", hi: "जोशी परिवार" }, members: ["Smt. Savitaben & Shri Harilal Joshi", "Smt. Jagruti & Shri Nilesh Joshi", "Riddhi Joshi"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first pole of the wedding mandap is planted with prayers.", gu: "પૂજા સાથે લગ્ન મંડપનો પહેલો સ્તંભ રોપાય છે.", hi: "पूजा के साथ विवाह मंडप का पहला स्तंभ रोपा जाता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Junagadh Junction is about 20 minutes away by car.", gu: "જૂનાગઢ જંક્શન કારથી આશરે ૨૦ મિનિટ દૂર છે.", hi: "जूनागढ़ जंक्शन कार से लगभग 20 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Krunal Raval", phone: "+919800000033", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Riddhi Joshi", phone: "+919800000034", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-11-05" },
  hashtag: "#HarshNiDhruvi",
};

/** Kamal: the sample wedding of the design. */
export const sampleKamal: WeddingData = {
  ...sampleMameru,
  bride: { name: { en: "Devanshi", gu: "દેવાંશી", hi: "देवांशी" }, parents: { en: "Smt. Bhavna & Shri Hitesh Desai", gu: "શ્રીમતી ભાવના અને શ્રી હિતેશ દેસાઈ", hi: "श्रीमती भावना एवं श्री हितेश देसाई" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Parth", gu: "પાર્થ", hi: "पार्थ" }, parents: { en: "Smt. Rekha & Shri Mukesh Amin", gu: "શ્રીમતી રેખા અને શ્રી મુકેશ અમીન", hi: "श्रीमती रेखा एवं श्री मुकेश अमीन" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2028-11-23",
  city: { en: "Nadiad", gu: "નડિયાદ", hi: "नडियाद" },
  grandparents: { en: "Smt. Savitaben &\nShri Ramanlal Desai", gu: "શ્રીમતી સવિતાબેન અને\nશ્રી રમણલાલ દેસાઈ", hi: "श्रीमती सविताबेन एवं\nश्री रमणलाल देसाई" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Devanshi with Parth.", gu: "અમારી પૌત્રી ચિ. દેવાંશીના શુભ લગ્ન ચિ. પાર્થ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. देवांशी का शुभ विवाह चि. पार्थ के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The lotus has opened, and so have our doors.", gu: "કમળ ખીલ્યું છે અને અમારાં દ્વાર પણ.", hi: "कमल खिल गया है और हमारे द्वार भी।" },
  story: { en: "Devanshi was sketching the lotus pond at Santram Road when Parth asked if the seat beside her was free. He has not left it since.", gu: "દેવાંશી તળાવનાં કમળ દોરતી હતી ત્યારે પાર્થે પૂછ્યું કે બાજુની જગ્યા ખાલી છે? ત્યારથી એ જગ્યા એણે છોડી નથી.", hi: "देवांशी तालाब के कमल बना रही थी, जब पार्थ ने पूछा कि पास की जगह ख़ाली है? तब से वह जगह उसने छोड़ी नहीं।" },
  events: [
    { id: "k1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2028-11-21T09:00:00+05:30", endsAt: "2028-11-21T11:00:00+05:30", venue: "Desai Residence", address: "Santram Road, Nadiad", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "k2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2028-11-21T15:00:00+05:30", endsAt: "2028-11-21T19:00:00+05:30", venue: "Desai Residence", address: "Santram Road, Nadiad", mapsUrl: null, dressCode: "leaf green", colors: [{ name: "Lily pad", hex: "#4f7f4b" }], description: {} },
    { id: "k3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2028-11-22T09:00:00+05:30", endsAt: "2028-11-22T11:30:00+05:30", venue: "Desai Residence", address: "Santram Road, Nadiad", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "k4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2028-11-22T19:30:00+05:30", endsAt: "2028-11-22T23:30:00+05:30", venue: "Sarovar Party Plot", address: "College Road, Nadiad", mapsUrl: null, dressCode: "festive", colors: [{ name: "Lotus pink", hex: "#c73f72" }], description: {} },
    { id: "k5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2028-11-23T10:00:00+05:30", endsAt: "2028-11-23T14:00:00+05:30", venue: "Sarovar Party Plot", address: "College Road, Nadiad", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#fdf1da" }, { name: "Pond blue", hex: "#0f3d46" }], description: {} },
    { id: "k6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2028-11-23T19:00:00+05:30", endsAt: "2028-11-23T22:30:00+05:30", venue: "Sarovar Party Plot", address: "College Road, Nadiad", mapsUrl: null, dressCode: "formal", colors: [{ name: "Gold", hex: "#c39a45" }], description: {} },
  ],
  venue: { name: "Sarovar Party Plot", address: "College Road, Nadiad", mapsUrl: null },
  families: [
    { title: { en: "Desai family", gu: "દેસાઈ પરિવાર", hi: "देसाई परिवार" }, members: ["Smt. Savitaben & Shri Ramanlal Desai", "Smt. Bhavna & Shri Hitesh Desai", "Krupa & Nirav Desai"] },
    { title: { en: "Amin family", gu: "અમીન પરિવાર", hi: "अमीन परिवार" }, members: ["Smt. Kantaben & Shri Ishwarbhai Amin", "Smt. Rekha & Shri Mukesh Amin", "Foram Amin"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, native: "मेहंदी", text: { en: "Henna is drawn on the bride's hands, with the groom's initial hidden in it.", gu: "કન્યાના હાથમાં મહેંદી મૂકાય છે, તેમાં વરનો પહેલો અક્ષર સંતાડેલો હોય છે.", hi: "वधू के हाथों में मेहंदी रचाई जाती है, जिसमें वर का पहला अक्षर छिपा होता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Nadiad Junction is about 10 minutes away by car.", gu: "નડિયાદ જંકશન કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "नडियाद जंक्शन कार से लगभग 10 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Nirav Desai", phone: "+919800000033", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Foram Amin", phone: "+919800000034", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2028-11-05" },
  hashtag: "#DevanshiNoParth",
  closing: {},
};

/** Abhla: the sample wedding of the design. */
export const sampleAbhla: WeddingData = {
  ...sampleMameru,
  bride: { name: { en: "Devanshi", gu: "દેવાંશી", hi: "देवांशी" }, parents: { en: "Smt. Bhavna & Shri Mahesh Gor", gu: "શ્રીમતી ભાવના અને શ્રી મહેશ ગોર", hi: "श्रीमती भावना एवं श्री महेश गोर" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Harshil", gu: "હર્ષિલ", hi: "हर्षिल" }, parents: { en: "Smt. Jyoti & Shri Kamlesh Thacker", gu: "શ્રીમતી જ્યોતિ અને શ્રી કમલેશ ઠક્કર", hi: "श्रीमती ज्योति एवं श्री कमलेश ठक्कर" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-11-24",
  city: { en: "Bhuj", gu: "ભુજ", hi: "भुज" },
  blessing: "શ્રી ગણેશાય નમઃ",
  grandparents: { en: "Smt. Kankuben &\nShri Devji Gor", gu: "શ્રીમતી કંકુબેન અને\nશ્રી દેવજી ગોર", hi: "श्रीमती कंकुबेन एवं\nश्री देवजी गोर" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Devanshi with Harshil.", gu: "અમારી પૌત્રી ચિ. દેવાંશીના શુભ લગ્ન ચિ. હર્ષિલ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. देवांशी का शुभ विवाह चि. हर्षिल के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The cloth is out, the mirrors are stitched and the house is waiting for you.", gu: "ભરતકામ પાથરી દીધું છે, આભલાં ટંકાઈ ગયાં છે અને ઘર આપની રાહ જુએ છે.", hi: "कढ़ाई बिछ चुकी है, शीशे टँक चुके हैं और घर आपकी राह देख रहा है।" },
  story: { en: "Devanshi was mending a mirror-work odhani at her aunt's shop in Bhuj when Harshil walked in for a safa. He still has not chosen one.", gu: "દેવાંશી ભુજમાં માસીની દુકાને આભલાંવાળી ઓઢણી સાંધતી હતી ત્યારે હર્ષિલ સાફો લેવા આવ્યો. સાફો તે હજી પસંદ કરી શક્યો નથી.", hi: "देवांशी भुज में मौसी की दुकान पर शीशे वाली ओढ़नी ठीक कर रही थी जब हर्षिल साफ़ा लेने आया। साफ़ा वह आज तक नहीं चुन पाया।" },
  events: [
    { id: "a1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-11-22T09:00:00+05:30", endsAt: "2029-11-22T11:00:00+05:30", venue: "Gor Delo", address: "Vaniyavad, Bhuj", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#d8452a" }], description: {} },
    { id: "a2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-11-22T16:00:00+05:30", endsAt: "2029-11-22T19:30:00+05:30", venue: "Gor Delo", address: "Vaniyavad, Bhuj", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Parrot", hex: "#2f9e55" }], description: {} },
    { id: "a3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-11-23T09:30:00+05:30", endsAt: "2029-11-23T11:30:00+05:30", venue: "Gor Delo", address: "Vaniyavad, Bhuj", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#f5a623" }], description: {} },
    { id: "a4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-11-23T20:00:00+05:30", endsAt: "2029-11-23T23:30:00+05:30", venue: "Rann Vatika Lawns", address: "Mirzapar Road, Bhuj", mapsUrl: null, dressCode: "mirror-work chaniya choli and kediyu", colors: [{ name: "Rani", hex: "#d92d6a" }, { name: "Indigo", hex: "#27306b" }], description: {} },
    { id: "a5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-11-24T10:30:00+05:30", endsAt: "2029-11-24T14:00:00+05:30", venue: "Rann Vatika Lawns", address: "Mirzapar Road, Bhuj", mapsUrl: null, dressCode: null, colors: [{ name: "Maroon", hex: "#5a1230" }, { name: "Marigold", hex: "#ffc247" }], description: {} },
    { id: "a6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-11-24T19:00:00+05:30", endsAt: "2029-11-24T22:30:00+05:30", venue: "Rann Vatika Lawns", address: "Mirzapar Road, Bhuj", mapsUrl: null, dressCode: "formal", colors: [{ name: "Turquoise", hex: "#17a29b" }], description: {} },
  ],
  venue: { name: "Rann Vatika Lawns", address: "Mirzapar Road, Bhuj", mapsUrl: null },
  families: [
    { title: { en: "Gor family", gu: "ગોર પરિવાર", hi: "गोर परिवार" }, members: ["Smt. Kankuben & Shri Devji Gor", "Smt. Bhavna & Shri Mahesh Gor", "Krupa & Parth Gor"] },
    { title: { en: "Thacker family", gu: "ઠક્કર પરિવાર", hi: "ठक्कर परिवार" }, members: ["Smt. Maniben & Shri Valji Thacker", "Smt. Jyoti & Shri Kamlesh Thacker", "Mitali Thacker"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first pole of the mandap is set up with prayers.", gu: "પૂજા સાથે મંડપનો પહેલો થાંભલો રોપાય છે.", hi: "पूजा के साथ मंडप का पहला खंभा गाड़ा जाता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Bhuj station is about 15 minutes away by car.", gu: "ભુજ સ્ટેશન કારથી આશરે ૧૫ મિનિટ દૂર છે.", hi: "भुज स्टेशन कार से लगभग 15 मिनट दूर है।" } },
    { icon: "plane", title: { en: "By air", gu: "હવાઈ માર્ગે", hi: "हवाई मार्ग से" }, text: { en: "Bhuj airport is a short drive from the lawns.", gu: "ભુજ એરપોર્ટ લૉન્સથી થોડે જ દૂર છે.", hi: "भुज हवाई अड्डा लॉन्स से थोड़ी ही दूर है।" } },
  ],
  contacts: [
    { name: "Parth Gor", phone: "+919800000035", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Mitali Thacker", phone: "+919800000036", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-11-05" },
  hashtag: "#HarshilNeDevanshi",
};

/** Rangoli: the sample wedding of the design. */
export const sampleRangoli: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Riddhi", gu: "રિદ્ધિ", hi: "रिद्धि" }, parents: { en: "Smt. Hina & Shri Bhavesh Patel", gu: "શ્રીમતી હીના અને શ્રી ભાવેશ પટેલ", hi: "श्रीमती हीना एवं श्री भावेश पटेल" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Yash", gu: "યશ", hi: "यश" }, parents: { en: "Smt. Nayana & Shri Rajesh Shah", gu: "શ્રીમતી નયના અને શ્રી રાજેશ શાહ", hi: "श्रीमती नयना एवं श्री राजेश शाह" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-01-21",
  city: { en: "Anand", gu: "આણંદ", hi: "आणंद" },
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  storyMilestones: [],
  storyPhoto: null,
  closing: { en: "Come and add your colour to our celebration", gu: "અમારા આંગણાની રંગોળીમાં આપની હાજરીનો રંગ પૂરવા પધારો", hi: "हमारे आँगन की रंगोली में अपनी उपस्थिति का रंग भरने पधारें" },
  grandparents: { en: "Smt. Savitaben &\nShri Chimanbhai Patel", gu: "શ્રીમતી સવિતાબેન અને\nશ્રી ચીમનભાઈ પટેલ", hi: "श्रीमती सविताबेन एवं\nश्री चिमनभाई पटेल" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Riddhi with Yash.", gu: "અમારી પૌત્રી ચિ. રિદ્ધિના શુભ લગ્ન ચિ. યશ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. रिद्धि का शुभ विवाह चि. यश के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The courtyard is washed, the colours are ready and the first dot of the rangoli waits for you.", gu: "આંગણું ધોવાઈ ગયું છે, રંગો તૈયાર છે અને રંગોળીનું પહેલું ટપકું આપની રાહ જુએ છે.", hi: "आँगन धुल चुका है, रंग तैयार हैं और रंगोली की पहली बिंदी आपकी राह देख रही है।" },
  story: { en: "They met one Diwali eve, both reaching for the same bowl of pink powder. The rangoli was never finished; the conversation still has not.", gu: "દિવાળીની એક સાંજે બંનેનો હાથ ગુલાબી રંગની એક જ વાટકી પર પડ્યો. રંગોળી તો અધૂરી રહી, પણ વાતો હજી ચાલુ છે.", hi: "दीवाली की एक शाम दोनों का हाथ गुलाबी रंग की एक ही कटोरी पर पड़ा। रंगोली तो अधूरी रही, पर बातें अब भी जारी हैं।" },
  events: [
    { id: "p1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-01-19T09:00:00+05:30", endsAt: "2029-01-19T11:00:00+05:30", venue: "Patel Residence", address: "Vidyanagar Road, Anand", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "p2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-01-20T09:00:00+05:30", endsAt: "2029-01-20T11:30:00+05:30", venue: "Patel Residence", address: "Vidyanagar Road, Anand", mapsUrl: null, dressCode: "shades of yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }, { name: "Marigold", hex: "#e8780c" }], description: { en: "Wear something that does not mind a little yellow." } },
    { id: "p3", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-01-20T15:00:00+05:30", endsAt: "2029-01-20T18:00:00+05:30", venue: "Patel Residence", address: "Vidyanagar Road, Anand", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Leaf green", hex: "#3f7d28" }], description: {} },
    { id: "p4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-01-20T19:30:00+05:30", endsAt: "2029-01-20T23:30:00+05:30", venue: "Madhuvan Party Plot", address: "Sojitra Road, Anand", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }], description: {} },
    { id: "p5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-01-21T10:00:00+05:30", endsAt: "2029-01-21T14:00:00+05:30", venue: "Madhuvan Party Plot", address: "Sojitra Road, Anand", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#fff3d4" }, { name: "Brass", hex: "#b8862b" }], description: {} },
    { id: "p6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-01-21T19:00:00+05:30", endsAt: "2029-01-21T22:30:00+05:30", venue: "Madhuvan Party Plot", address: "Sojitra Road, Anand", mapsUrl: null, dressCode: "formal", colors: [{ name: "Gold", hex: "#b8862b" }], description: {} },
  ],
  venue: { name: "Madhuvan Party Plot", address: "Sojitra Road, Anand", mapsUrl: null },
  families: [
    { title: { en: "Patel family", gu: "પટેલ પરિવાર", hi: "पटेल परिवार" }, members: ["Smt. Savitaben & Shri Chimanbhai Patel", "Smt. Hina & Shri Bhavesh Patel", "Krupa & Jay Patel"] },
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Smt. Kantaben & Shri Ramanlal Shah", "Smt. Nayana & Shri Rajesh Shah", "Mansi Shah"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first pole of the mandap is blessed and set up.", gu: "મંડપનો માણેકસ્તંભ પૂજીને રોપવામાં આવે છે.", hi: "मंडप का पहला स्तंभ पूजन के साथ स्थापित होता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Elders and cousins apply turmeric paste with songs and laughter, for a glow and for protection.", gu: "ગીતો અને હાસ્ય સાથે વડીલો અને ભાઈ-બહેનો પીઠી ચોળે છે.", hi: "गीतों और हँसी के साथ बड़े और भाई-बहन हल्दी लगाते हैं।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Anand station is about 10 minutes away by car.", gu: "આણંદ સ્ટેશન કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "आणंद स्टेशन कार से लगभग 10 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the party plot.", gu: "પાર્ટી પ્લોટ ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "पार्टी प्लॉट पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Jay Patel", phone: "+919800000121", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Mansi Shah", phone: "+919800000122", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-01-05" },
  hashtag: "#RiddhiNaRangeYash",
};

/** Patang: the sample wedding of the design, in the weeks after Uttarayan. */
export const samplePatang: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Krisha", gu: "ક્રિશા", hi: "क्रिशा" }, parents: { en: "Smt. Jignasha & Shri Hitesh Shah", gu: "શ્રીમતી જિજ્ઞાશા અને શ્રી હિતેશ શાહ", hi: "श्रीमती जिज्ञाशा एवं श्री हितेश शाह" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Meet", gu: "મીત", hi: "मीत" }, parents: { en: "Smt. Nisha & Shri Paresh Parikh", gu: "શ્રીમતી નિશા અને શ્રી પરેશ પરીખ", hi: "श्रीमती निशा एवं श्री परेश परीख" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-01-21",
  city: { en: "Ahmedabad", gu: "અમદાવાદ", hi: "अहमदाबाद" },
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  storyMilestones: [],
  storyPhoto: null,
  closing: { en: "Come, fill our sky with your blessings", gu: "આપના આશીર્વાદથી અમારું આકાશ ભરી દેવા પધારો", hi: "अपने आशीर्वाद से हमारा आसमान भरने पधारें" },
  grandparents: { en: "Smt. Induben &\nShri Ramniklal Shah", gu: "શ્રીમતી ઇન્દુબેન અને\nશ્રી રમણીકલાલ શાહ", hi: "श्रीमती इंदुबेन एवं\nश्री रमणीकलाल शाह" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Krisha with Meet.", gu: "અમારી પૌત્રી ચિ. ક્રિશાના શુભ લગ્ન ચિ. મીત સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. क्रिशा का शुभ विवाह चि. मीत के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The strings are wound, the terrace is swept and the sky over the old city is waiting for you.", gu: "દોરી વીંટાઈ ગઈ છે, અગાશી સજી ગઈ છે અને જૂના શહેરનું આકાશ આપની રાહ જુએ છે.", hi: "डोर लिपट चुकी है, छत सज गई है और पुराने शहर का आसमान आपकी राह देख रहा है।" },
  story: { en: "Their kites tangled across two terraces one Uttarayan. Meet says he cut hers. Krisha says look again.", gu: "એક ઉત્તરાયણે બે અગાશી વચ્ચે બંનેની પતંગના પેચ લાગ્યા. મીત કહે છે કે એણે કાપી. ક્રિશા કહે છે, ફરી જુઓ.", hi: "एक उत्तरायण पर दो छतों के बीच दोनों की पतंगें उलझ गईं। मीत कहता है कि उसने काटी। क्रिशा कहती है, फिर से देखो।" },
  events: [
    { id: "k1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-01-19T09:00:00+05:30", endsAt: "2029-01-19T11:00:00+05:30", venue: "Shah Residence", address: "Khadia, Ahmedabad", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "k2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-01-20T09:00:00+05:30", endsAt: "2029-01-20T11:30:00+05:30", venue: "Shah Residence", address: "Khadia, Ahmedabad", mapsUrl: null, dressCode: "shades of yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }, { name: "Marigold", hex: "#e8780c" }], description: {} },
    { id: "k3", kind: "mehndi", name: { en: "Mehndi on the terrace", gu: "અગાશી પર મહેંદી", hi: "छत पर मेहंदी" }, startsAt: "2029-01-20T14:30:00+05:30", endsAt: "2029-01-20T17:30:00+05:30", venue: "Shah Residence", address: "Khadia, Ahmedabad", mapsUrl: null, dressCode: "bright colours", colors: [{ name: "Sky blue", hex: "#3f9bd1" }, { name: "Kite pink", hex: "#e2418a" }], description: { en: "Bring your sunglasses; there will be kites to fly." } },
    { id: "k4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-01-20T19:30:00+05:30", endsAt: "2029-01-20T23:30:00+05:30", venue: "Sabarmati Party Plot", address: "Riverfront Road, Ahmedabad", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }], description: {} },
    { id: "k5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-01-21T10:00:00+05:30", endsAt: "2029-01-21T14:00:00+05:30", venue: "Sabarmati Party Plot", address: "Riverfront Road, Ahmedabad", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#fff3d4" }, { name: "Red", hex: "#a81f17" }], description: {} },
    { id: "k6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-01-21T19:00:00+05:30", endsAt: "2029-01-21T22:30:00+05:30", venue: "Sabarmati Party Plot", address: "Riverfront Road, Ahmedabad", mapsUrl: null, dressCode: "formal", colors: [{ name: "Navy", hex: "#1b2a66" }], description: {} },
  ],
  venue: { name: "Sabarmati Party Plot", address: "Riverfront Road, Ahmedabad", mapsUrl: null },
  families: [
    { title: { en: "Shah family", gu: "શાહ પરિવાર", hi: "शाह परिवार" }, members: ["Smt. Induben & Shri Ramniklal Shah", "Smt. Jignasha & Shri Hitesh Shah", "Riya & Harsh Shah"] },
    { title: { en: "Parikh family", gu: "પરીખ પરિવાર", hi: "परीख परिवार" }, members: ["Smt. Lilaben & Shri Chandubhai Parikh", "Smt. Nisha & Shri Paresh Parikh", "Devanshi Parikh"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first pole of the mandap is blessed and set up.", gu: "મંડપનો માણેકસ્તંભ પૂજીને રોપવામાં આવે છે.", hi: "मंडप का पहला स्तंभ पूजन के साथ स्थापित होता है।" } },
    { title: { en: "Mameru", gu: "મામેરું", hi: "मामेरू" }, native: "मामेरू", text: { en: "The bride's maternal uncle arrives with gifts and blessings.", gu: "કન્યાના મામા ભેટ અને આશીર્વાદ લઈને પધારે છે.", hi: "कन्या के मामा उपहार और आशीर्वाद लेकर आते हैं।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Ahmedabad Junction is about 20 minutes away by car.", gu: "અમદાવાદ જંક્શન કારથી આશરે ૨૦ મિનિટ દૂર છે.", hi: "अहमदाबाद जंक्शन कार से लगभग 20 मिनट दूर है।" } },
    { icon: "plane", title: { en: "By air", gu: "હવાઈ માર્ગે", hi: "हवाई मार्ग से" }, text: { en: "The airport is about 25 minutes from the venue.", gu: "એરપોર્ટથી લગ્નસ્થળ આશરે ૨૫ મિનિટ દૂર છે.", hi: "हवाई अड्डे से विवाह स्थल लगभग 25 मिनट दूर है।" } },
  ],
  contacts: [
    { name: "Harsh Shah", phone: "+919800000031", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Devanshi Parikh", phone: "+919800000032", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-01-05" },
  hashtag: "#KrishaMeetNiPatang",
};

/** Gaja: the sample wedding of the design. */
export const sampleGaja: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Nandini", gu: "નંદિની", hi: "नंदिनी" }, parents: { en: "Smt. Hetal & Shri Bhavesh Amin", gu: "શ્રીમતી હેતલ અને શ્રી ભાવેશ અમીન", hi: "श्रीमती हेतल एवं श्री भावेश अमीन" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Rudra", gu: "રુદ્ર", hi: "रुद्र" }, parents: { en: "Smt. Jigisha & Shri Mayank Thakkar", gu: "શ્રીમતી જિગીષા અને શ્રી મયંક ઠક્કર", hi: "श्रीमती जिगीषा एवं श्री मयंक ठक्कर" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-02-11",
  city: { en: "Vadodara", gu: "વડોદરા", hi: "वडोदरा" },
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  storyMilestones: [],
  storyPhoto: null,
  closing: { en: "Our doors are dressed and our hearts are waiting for you", gu: "આંગણું શણગાર્યું છે, આપની પધરામણીની રાહ છે", hi: "आँगन सजा है, आपके पधारने की प्रतीक्षा है" },
  grandparents: { en: "Smt. Induben &\nShri Ratilal Amin", gu: "શ્રીમતી ઇન્દુબેન અને\nશ્રી રતિલાલ અમીન", hi: "श्रीमती इंदुबेन एवं\nश्री रतिलाल अमीन" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Nandini with Rudra.", gu: "અમારી પૌત્રી ચિ. નંદિનીના શુભ લગ્ન ચિ. રુદ્ર સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. नंदिनी का शुभ विवाह चि. रुद्र के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The elephants are dressed, the drums are tuned and the whole house is waiting for you.", gu: "હાથી શણગારાઈ ગયા છે, ઢોલ ગાજવા તૈયાર છે અને આખું ઘર આપની રાહ જુએ છે.", hi: "हाथी सज गए हैं, ढोल तैयार हैं और पूरा घर आपकी राह देख रहा है।" },
  story: { en: "Rudra first saw Nandini at the Navratri ground, where she was leading the garba and he was still learning the steps.", gu: "રુદ્રએ નંદિનીને પહેલી વાર નવરાત્રિના મેદાનમાં જોઈ, જ્યાં તે ગરબામાં સૌથી આગળ હતી અને એ હજી સ્ટેપ શીખતો હતો.", hi: "रुद्र ने नंदिनी को पहली बार नवरात्रि के मैदान में देखा, जहाँ वह गरबा में सबसे आगे थी और वह अभी कदम सीख रहा था।" },
  events: [
    { id: "g1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-02-09T09:00:00+05:30", endsAt: "2029-02-09T11:00:00+05:30", venue: "Amin Residence", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0301f" }], description: {} },
    { id: "g2", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-02-09T15:00:00+05:30", endsAt: "2029-02-09T19:00:00+05:30", venue: "Amin Residence", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Henna green", hex: "#5f7d2a" }, { name: "Mustard", hex: "#d9a21f" }], description: {} },
    { id: "g3", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-02-10T09:00:00+05:30", endsAt: "2029-02-10T11:30:00+05:30", venue: "Amin Residence", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: {} },
    { id: "g4", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-02-10T19:30:00+05:30", endsAt: "2029-02-10T23:30:00+05:30", venue: "Rajmahal Lawns", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }], description: {} },
    { id: "g5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-02-11T10:00:00+05:30", endsAt: "2029-02-11T14:00:00+05:30", venue: "Rajmahal Lawns", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#f8f1e2" }, { name: "Henna", hex: "#7a2e14" }], description: {} },
    { id: "g6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-02-11T19:00:00+05:30", endsAt: "2029-02-11T22:30:00+05:30", venue: "Rajmahal Lawns", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "formal", colors: [{ name: "Gold", hex: "#b8872f" }], description: {} },
  ],
  venue: { name: "Rajmahal Lawns", address: "Alkapuri, Vadodara", mapsUrl: null },
  families: [
    { title: { en: "Amin family", gu: "અમીન પરિવાર", hi: "अमीन परिवार" }, members: ["Smt. Induben & Shri Ratilal Amin", "Smt. Hetal & Shri Bhavesh Amin", "Vidhi & Kunal Amin"] },
    { title: { en: "Thakkar family", gu: "ઠક્કર પરિવાર", hi: "ठक्कर परिवार" }, members: ["Smt. Kokilaben & Shri Jayantilal Thakkar", "Smt. Jigisha & Shri Mayank Thakkar", "Riya Thakkar"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, native: "मेहंदी", text: { en: "Henna is drawn on the bride's hands, with the groom's initial hidden in it.", gu: "કન્યાના હાથમાં મહેંદી મૂકાય છે, તેમાં વરનો પહેલો અક્ષર સંતાડેલો હોય છે.", hi: "वधू के हाथों में मेहंदी रचाई जाती है, जिसमें वर का पहला अक्षर छिपा होता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Turmeric is applied with songs and laughter.", gu: "ગીતો અને હાસ્ય સાથે પીઠી ચોળવામાં આવે છે.", hi: "गीतों और हँसी के साथ हल्दी लगाई जाती है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Vadodara station is about 10 minutes away by car.", gu: "વડોદરા સ્ટેશન કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "वडोदरा स्टेशन कार से लगभग 10 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available at the lawns.", gu: "લૉન ખાતે પાર્કિંગની વ્યવસ્થા છે.", hi: "लॉन पर पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Kunal Amin", phone: "+919800000019", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Riya Thakkar", phone: "+919800000020", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-01-25" },
  hashtag: "#RudraNiNandini",
};

/** Mogra: the sample wedding of the design. */
export const sampleMogra: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Ishita", gu: "ઈશિતા", hi: "इशिता" }, parents: { en: "Smt. Nisha & Shri Hiren Bhatt", gu: "શ્રીમતી નિશા અને શ્રી હિરેન ભટ્ટ", hi: "श्रीमती निशा एवं श्री हिरेन भट्ट" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Dhaval", gu: "ધવલ", hi: "धवल" }, parents: { en: "Smt. Alpa & Shri Kamlesh Joshi", gu: "શ્રીમતી અલ્પા અને શ્રી કમલેશ જોશી", hi: "श्रीमती अल्पा एवं श्री कमलेश जोशी" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-01-21",
  city: { en: "Bhavnagar", gu: "ભાવનગર", hi: "भावनगर" },
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  storyMilestones: [],
  storyPhoto: null,
  closing: { en: "Come, sit with us under the moon and bless us", gu: "ચાંદનીની સાક્ષીએ આશીર્વાદ આપવા પધારજો", hi: "चाँदनी की साक्षी में आशीर्वाद देने पधारिए" },
  grandparents: { en: "Smt. Savitaben &\nShri Jayantilal Bhatt", gu: "શ્રીમતી સવિતાબેન અને\nશ્રી જયંતિલાલ ભટ્ટ", hi: "श्रीमती सविताबेन एवं\nश्री जयंतिलाल भट्ट" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Ishita with Dhaval.", gu: "અમારી પૌત્રી ચિ. ઈશિતાના શુભ લગ્ન ચિ. ધવલ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી અમારા આનંદમાં વધારો કરશો.", hi: "हमारी पौत्री सौ. इशिता का शुभ विवाह चि. धवल के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर हमारा आनंद बढ़ाएँ।" },
  welcome: { en: "The mogra is in bloom, the moon is nearly full and the house is waiting for you.", gu: "મોગરો મહોરી ઊઠ્યો છે, ચાંદો પૂનમ ભણી છે અને ઘર આપની રાહ જુએ છે.", hi: "मोगरा खिल उठा है, चाँद पूनम की ओर है और घर आपकी राह देख रहा है।" },
  story: { en: "He bought a string of mogra outside the Takhteshwar temple, and she has teased him ever since for not knowing whom to give it to.", gu: "તખ્તેશ્વર મંદિરની બહાર ધવલે મોગરાની વેણી લીધી, અને કોને આપવી તે ન સૂઝ્યું; ઈશિતા આજેય એ વાતે તેને ચીડવે છે.", hi: "तख्तेश्वर मंदिर के बाहर धवल ने मोगरे का गजरा लिया, और किसे दें यह न सूझा; इशिता आज भी इस पर उसे चिढ़ाती है।" },
  events: [
    { id: "g1", kind: "custom", name: { en: "Ganesh Puja", gu: "ગણેશ પૂજા", hi: "गणेश पूजा" }, startsAt: "2029-01-19T09:00:00+05:30", endsAt: "2029-01-19T11:00:00+05:30", venue: "Bhatt Residence", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Vermilion", hex: "#c0392b" }], description: {} },
    { id: "g2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-01-20T09:00:00+05:30", endsAt: "2029-01-20T11:30:00+05:30", venue: "Bhatt Residence", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "shades of yellow", colors: [{ name: "Champa", hex: "#e8c25a" }], description: { en: "Wear something that does not mind a little yellow." } },
    { id: "g3", kind: "mehndi", name: { en: "Mehndi", gu: "મહેંદી", hi: "मेहंदी" }, startsAt: "2029-01-20T15:00:00+05:30", endsAt: "2029-01-20T18:00:00+05:30", venue: "Bhatt Residence", address: "Waghawadi Road, Bhavnagar", mapsUrl: null, dressCode: "shades of green", colors: [{ name: "Jasmine leaf", hex: "#3d6f56" }], description: {} },
    { id: "g4", kind: "garba", name: { en: "Chandni Raas", gu: "ચાંદની રાસ", hi: "चाँदनी रास" }, startsAt: "2029-01-20T19:30:00+05:30", endsAt: "2029-01-20T23:30:00+05:30", venue: "Nilambag Lawns", address: "Station Road, Bhavnagar", mapsUrl: null, dressCode: "white and silver", colors: [{ name: "Jasmine white", hex: "#f4f6ee" }, { name: "Silver", hex: "#b9c6c8" }], description: {} },
    { id: "g5", kind: "ceremony", name: { en: "Lagna Vidhi", gu: "લગ્ન વિધિ", hi: "लग्न विधि" }, startsAt: "2029-01-21T10:00:00+05:30", endsAt: "2029-01-21T14:00:00+05:30", venue: "Nilambag Lawns", address: "Station Road, Bhavnagar", mapsUrl: null, dressCode: null, colors: [{ name: "Cream", hex: "#f6efd8" }, { name: "Soft gold", hex: "#c9ae69" }], description: {} },
    { id: "g6", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-01-21T19:00:00+05:30", endsAt: "2029-01-21T22:30:00+05:30", venue: "Nilambag Lawns", address: "Station Road, Bhavnagar", mapsUrl: null, dressCode: "formal", colors: [{ name: "Deep teal", hex: "#0f4a52" }], description: {} },
  ],
  venue: { name: "Nilambag Lawns", address: "Station Road, Bhavnagar", mapsUrl: null },
  families: [
    { title: { en: "Bhatt family", gu: "ભટ્ટ પરિવાર", hi: "भट्ट परिवार" }, members: ["Smt. Savitaben & Shri Jayantilal Bhatt", "Smt. Nisha & Shri Hiren Bhatt", "Riddhi & Karan Bhatt"] },
    { title: { en: "Joshi family", gu: "જોશી પરિવાર", hi: "जोशी परिवार" }, members: ["Smt. Kusumben & Shri Ramniklal Joshi", "Smt. Alpa & Shri Kamlesh Joshi", "Hiral Joshi"] },
  ],
  rituals: [
    { title: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, native: "गणेश स्थापना", text: { en: "Ganesha is welcomed home, so that all goes well.", gu: "સઘળું નિર્વિઘ્ને પાર પડે તે માટે ગણપતિની સ્થાપના.", hi: "सब कुछ निर्विघ्न हो, इसलिए गणपति की स्थापना।" } },
    { title: { en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત", hi: "मंडप मुहूर्त" }, native: "मंडप मुहूर्त", text: { en: "The first pole of the mandap is blessed and set up.", gu: "મંડપનો માણેકસ્તંભ પૂજીને રોપવામાં આવે છે.", hi: "मंडप का पहला स्तंभ पूजन के साथ स्थापित होता है।" } },
    { title: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, native: "पीठी", text: { en: "Elders and cousins apply turmeric paste with songs and laughter, for a glow and for protection.", gu: "ગીતો અને હાસ્ય સાથે વડીલો અને ભાઈ-બહેનો પીઠી ચોળે છે.", hi: "गीतों और हँसी के साथ बड़े और भाई-बहन हल्दी लगाते हैं।" } },
    { title: { en: "Var Ghodo", gu: "વરઘોડો", hi: "बारात" }, native: "वरयात्रा", text: { en: "The groom sets out with music, and the bride's family waits at the gate to welcome him.", gu: "વાજતેગાજતે વરરાજા નીકળે છે અને કન્યાપક્ષ દ્વારે પોંખવા ઊભો રહે છે.", hi: "गाजे-बाजे के साथ दूल्हा निकलता है और वधू पक्ष द्वार पर स्वागत करता है।" } },
    { title: { en: "Hast Melap", gu: "હસ્તમેળાપ", hi: "हस्त मिलाप" }, native: "पाणिग्रहण", text: { en: "The hands of the bride and groom are joined before the elders.", gu: "વડીલોની સાક્ષીએ વર-કન્યાના હાથ મળે છે.", hi: "बड़ों की साक्षी में वर-वधू के हाथ मिलाए जाते हैं।" } },
    { title: { en: "Mangal Phera", gu: "મંગળ ફેરા", hi: "मंगल फेरे" }, native: "मंगल फेरे", text: { en: "Four rounds around the sacred fire.", gu: "પવિત્ર અગ્નિની ફરતે ચાર મંગળ ફેરા.", hi: "पवित्र अग्नि के चारों ओर चार मंगल फेरे।" } },
    { title: { en: "Vidai", gu: "કન્યા વિદાય", hi: "विदाई" }, native: "विदाई", text: { en: "The bride leaves with the blessings of her home.", gu: "ઘરના આશીર્વાદ સાથે કન્યાની વિદાય.", hi: "घर के आशीर्वाद के साथ कन्या की विदाई।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Bhavnagar Terminus is about 10 minutes away by car.", gu: "ભાવનગર ટર્મિનસ કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "भावनगर टर्मिनस कार से लगभग 10 मिनट दूर है।" } },
    { icon: "car", title: { en: "Parking", gu: "પાર્કિંગ", hi: "पार्किंग" }, text: { en: "Parking is available beside the lawns.", gu: "લૉનની બાજુમાં પાર્કિંગની વ્યવસ્થા છે.", hi: "लॉन के पास पार्किंग की व्यवस्था है।" } },
  ],
  contacts: [
    { name: "Karan Bhatt", phone: "+919800000031", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Hiral Joshi", phone: "+919800000032", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-01-05" },
  hashtag: "#IshitaKaDhaval",
};

/** Agni: the sample wedding of the design. The wording of the seven vows is a simple modern one and is to be checked by an elder or the family priest. */
export const sampleAgni: WeddingData = {
  ...sampleMehndi,
  bride: { name: { en: "Vaidehi", gu: "વૈદેહી", hi: "वैदेही" }, parents: { en: "Smt. Hina & Shri Mukesh Thaker", gu: "શ્રીમતી હીના અને શ્રી મુકેશ ઠાકર", hi: "श्रीमती हीना एवं श्री मुकेश ठाकर" }, photo: "/templates/velvetbox/couple/bride.webp" },
  groom: { name: { en: "Aarav", gu: "આરવ", hi: "आरव" }, parents: { en: "Smt. Daksha & Shri Bharat Joshi", gu: "શ્રીમતી દક્ષા અને શ્રી ભરત જોશી", hi: "श्रीमती दक्षा एवं श्री भरत जोशी" }, photo: "/templates/velvetbox/couple/groom.webp" },
  date: "2029-11-25",
  city: { en: "Dwarka", gu: "દ્વારકા", hi: "द्वारका" },
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  blessedBy: undefined,
  storyMilestones: [],
  storyPhoto: null,
  closing: { en: "Come, bless us as we begin our life together", gu: "અમારા નવજીવનના આરંભે આશીર્વાદ આપવા પધારો", hi: "हमारे नए जीवन के आरंभ पर आशीर्वाद देने पधारें" },
  grandparents: { en: "Smt. Savitaben &\nShri Jayantilal Thaker", gu: "શ્રીમતી સવિતાબેન અને\nશ્રી જયંતિલાલ ઠાકર", hi: "श्रीमती सविताबेन एवं\nश्री जयंतीलाल ठाकर" },
  invitation: { en: "request the honour of your presence at the wedding of their granddaughter Vaidehi with Aarav.", gu: "અમારી પૌત્રી ચિ. વૈદેહીના શુભ લગ્ન ચિ. આરવ સાથે નિર્ધાર્યા છે. આ મંગલ પ્રસંગે આપ સહકુટુંબ પધારી નવદંપતીને આશીર્વાદ આપશો.", hi: "हमारी पौत्री सौ. वैदेही का शुभ विवाह चि. आरव के साथ निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर नवदंपति को आशीर्वाद दें।" },
  welcome: { en: "By the sea at Dwarka, before the sacred fire, we begin.", gu: "દ્વારકાના સાગરકાંઠે, પવિત્ર અગ્નિની સાક્ષીએ, અમારી નવી શરૂઆત.", hi: "द्वारका के सागर तट पर, पवित्र अग्नि के सामने, हमारी नई शुरुआत।" },
  story: { en: "Two families met on a pilgrimage to Dwarka. The children were sent to buy water and came back two hours later.", gu: "બે પરિવારો દ્વારકાની યાત્રામાં મળ્યા. બાળકોને પાણી લેવા મોકલ્યા, અને બંને બે કલાકે પાછાં આવ્યાં.", hi: "दो परिवार द्वारका की यात्रा में मिले। बच्चों को पानी लेने भेजा गया, और दोनों दो घंटे बाद लौटे।" },
  events: [
    { id: "a1", kind: "custom", name: { en: "Ganesh Sthapana", gu: "ગણેશ સ્થાપના", hi: "गणेश स्थापना" }, startsAt: "2029-11-23T09:00:00+05:30", endsAt: "2029-11-23T11:00:00+05:30", venue: "Thaker Residence", address: "Teen Batti Chowk, Dwarka", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Sindoor", hex: "#b3211a" }], description: {} },
    { id: "a2", kind: "haldi", name: { en: "Pithi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2029-11-24T09:00:00+05:30", endsAt: "2029-11-24T11:30:00+05:30", venue: "Thaker Residence", address: "Teen Batti Chowk, Dwarka", mapsUrl: null, dressCode: "shades of yellow", colors: [{ name: "Turmeric", hex: "#eaa912" }], description: { en: "Wear something that does not mind a little yellow." } },
    { id: "a3", kind: "garba", name: { en: "Raas Garba", gu: "રાસ ગરબા", hi: "रास गरबा" }, startsAt: "2029-11-24T19:30:00+05:30", endsAt: "2029-11-24T23:30:00+05:30", venue: "Gomti Party Plot", address: "Okha Road, Dwarka", mapsUrl: null, dressCode: "festive", colors: [{ name: "Peacock", hex: "#157f7a" }, { name: "Marigold", hex: "#e8780c" }], description: {} },
    { id: "a4", kind: "ceremony", name: { en: "Lagna and Saptapadi", gu: "લગ્ન અને સપ્તપદી", hi: "विवाह एवं सप्तपदी" }, startsAt: "2029-11-25T10:15:00+05:30", endsAt: "2029-11-25T14:00:00+05:30", venue: "Gomti Party Plot", address: "Okha Road, Dwarka", mapsUrl: null, dressCode: "traditional", colors: [{ name: "Maroon", hex: "#7a1420" }, { name: "Gold", hex: "#c4943a" }], description: {} },
    { id: "a5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2029-11-25T19:00:00+05:30", endsAt: "2029-11-25T22:30:00+05:30", venue: "Gomti Party Plot", address: "Okha Road, Dwarka", mapsUrl: null, dressCode: "formal", colors: [{ name: "Ivory", hex: "#fbf3e2" }], description: {} },
  ],
  venue: { name: "Gomti Party Plot", address: "Okha Road, Dwarka", mapsUrl: null },
  families: [
    { title: { en: "Thaker family", gu: "ઠાકર પરિવાર", hi: "ठाकर परिवार" }, members: ["Smt. Savitaben & Shri Jayantilal Thaker", "Smt. Hina & Shri Mukesh Thaker", "Riddhi & Kunal Thaker"] },
    { title: { en: "Joshi family", gu: "જોશી પરિવાર", hi: "जोशी परिवार" }, members: ["Smt. Kamlaben & Shri Harshad Joshi", "Smt. Daksha & Shri Bharat Joshi", "Nisha Joshi"] },
  ],
  // the seven vows: simple wording, to be checked by an elder; families and priests word them differently
  rituals: [
    { title: { en: "Food and care", gu: "અન્ન અને સંભાળ", hi: "अन्न और देखभाल" }, native: "अन्न", text: { en: "We will provide for our home and take care of each other.", gu: "અમે અમારા ઘરનું પાલન કરીશું અને એકબીજાની સંભાળ રાખીશું.", hi: "हम अपने घर का पालन करेंगे और एक-दूसरे का ध्यान रखेंगे।" } },
    { title: { en: "Strength", gu: "શક્તિ", hi: "शक्ति" }, native: "ऊर्जा", text: { en: "We will stand by each other and grow strong in body and mind.", gu: "અમે એકબીજાની સાથે રહીશું અને તન-મનથી સબળ બનીશું.", hi: "हम एक-दूसरे का साथ देंगे और तन-मन से सबल बनेंगे।" } },
    { title: { en: "Prosperity", gu: "સમૃદ્ધિ", hi: "समृद्धि" }, native: "रायस्पोष", text: { en: "We will earn honestly and use what we have wisely.", gu: "અમે પ્રામાણિકતાથી કમાઈશું અને જે મળે તેનો સમજદારીથી ઉપયોગ કરીશું.", hi: "हम ईमानदारी से कमाएँगे और जो मिले उसका समझदारी से उपयोग करेंगे।" } },
    { title: { en: "Happiness and respect", gu: "સુખ અને સન્માન", hi: "सुख और सम्मान" }, native: "सुख", text: { en: "We will honour each other and our elders, in joy and in sorrow.", gu: "સુખમાં અને દુઃખમાં અમે એકબીજાનું અને વડીલોનું સન્માન કરીશું.", hi: "सुख और दुख में हम एक-दूसरे का और बड़ों का सम्मान करेंगे।" } },
    { title: { en: "Family", gu: "પરિવાર", hi: "परिवार" }, native: "प्रजा", text: { en: "We will care for our family and raise it with good values.", gu: "અમે અમારા પરિવારનું જતન કરીશું અને તેને સારા સંસ્કાર આપીશું.", hi: "हम अपने परिवार की देखभाल करेंगे और उसे अच्छे संस्कार देंगे।" } },
    { title: { en: "Through all seasons", gu: "દરેક ઋતુમાં સાથ", hi: "हर ऋतु में साथ" }, native: "ऋतु", text: { en: "We will stay together through every season of life, in good health and in hard times.", gu: "જીવનની દરેક ઋતુમાં, તંદુરસ્તીમાં અને કપરા સમયમાં, અમે સાથે રહીશું.", hi: "जीवन की हर ऋतु में, अच्छे स्वास्थ्य में और कठिन समय में, हम साथ रहेंगे।" } },
    { title: { en: "Friendship", gu: "મિત્રતા", hi: "मित्रता" }, native: "सखा", text: { en: "We will remain friends and faithful companions all our lives.", gu: "અમે જીવનભર મિત્ર અને વિશ્વાસુ સાથી બની રહીશું.", hi: "हम जीवन भर मित्र और विश्वासपात्र साथी बने रहेंगे।" } },
  ],
  travel: [
    { icon: "train", title: { en: "By train", gu: "રેલ માર્ગે", hi: "रेल मार्ग से" }, text: { en: "Dwarka station is about 10 minutes away by car.", gu: "દ્વારકા સ્ટેશન કારથી આશરે ૧૦ મિનિટ દૂર છે.", hi: "द्वारका स्टेशन कार से लगभग 10 मिनट दूर है।" } },
    { icon: "hotel", title: { en: "Stay", gu: "રહેવાની વ્યવસ્થા", hi: "ठहरने की व्यवस्था" }, text: { en: "Rooms are kept for guests from out of town. Please tell us when you reply.", gu: "બહારગામના મહેમાનો માટે રૂમ રાખ્યા છે. જવાબ આપતી વખતે જણાવશો.", hi: "बाहर से आने वाले मेहमानों के लिए कमरे रखे गए हैं। जवाब देते समय बताएँ।" } },
  ],
  contacts: [
    { name: "Kunal Thaker", phone: "+919800000031", role: { en: "Bride's brother", gu: "કન્યાના ભાઈ", hi: "वधू के भाई" } },
    { name: "Nisha Joshi", phone: "+919800000032", role: { en: "Groom's sister", gu: "વરની બહેન", hi: "वर की बहन" } },
  ],
  rsvp: { enabled: true, deadline: "2029-11-05" },
  hashtag: "#AaravNiVaidehi",
};

/** The sample wedding a template's demo (and its sample Kankotri) uses: the template's own sample where it has one. */
export function sampleForTheme(key: string): WeddingData {
  if (isEcard(key)) return sampleEngagement;
  if (isBabycard(key)) return sampleBabyShower;
  if (isBizcard(key)) return sampleBusinessFor(key);
  if (isBirthcard(key)) return sampleBirthFor(key);
  switch (key) {
    case "andaaz": return sampleAndaaz;
    case "palace": return samplePalace;
    case "garba": return sampleGarba;
    case "times": return sampleTimes;
    case "haveli": return sampleHaveli;
    case "jannatbagh": return sampleJannatBagh;
    case "ayodhya": return sampleAyodhya;
    case "velvetbox": return sampleVelvetbox;
    case "sheeshmahal": return sampleSheeshmahal;
    case "safedrann": return sampleSafedrann;
    case "filmy": return sampleFilmy;
    case "meenakari": return sampleMeenakari;
    case "aaras": return sampleAaras;
    case "gharcholu": return sampleGharcholu;
    case "saptapadi": return sampleSaptapadi;
    case "mandvo": return sampleMandvo;
    case "kankavati": return sampleKankavati;
    case "varghodo": return sampleVarghodo;
    case "mameru": return sampleMameru;
    case "mehndi": return sampleMehndi;
    case "rangoli": return sampleRangoli;
    case "patang": return samplePatang;
    case "gaja": return sampleGaja;
    case "mogra": return sampleMogra;
    case "agni": return sampleAgni;
    case "pithi": return samplePithi;
    case "mor": return sampleMor;
    case "diva": return sampleDiva;
    case "kamal": return sampleKamal;
    case "abhla": return sampleAbhla;
    default: return sampleWedding;
  }
}
