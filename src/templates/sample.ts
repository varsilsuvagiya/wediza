import type { WeddingData } from "./engine/types";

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
    { id: "e2", kind: "garba", name: { en: "Garba Night", gu: "ગરબા", hi: "गरबा" }, startsAt: "2027-01-21T20:00:00+05:30", endsAt: "2027-01-21T23:30:00+05:30", venue: "Shree Party Plot", address: "Gotri Road, Vadodara", mapsUrl: "https://maps.google.com/?q=Gotri+Road+Vadodara", dressCode: "Chaniya choli & kediyu", description: { en: "Dandiya ki taal pe, aaj poora parivar saath naache!" } },
    { id: "e3", kind: "haldi", name: { en: "Haldi", gu: "પીઠી", hi: "हल्दी" }, startsAt: "2027-01-22T09:00:00+05:30", endsAt: "2027-01-22T12:00:00+05:30", venue: "Patel Residence", address: "Alkapuri, Vadodara", mapsUrl: null, dressCode: "Yellow", description: { en: "Thodi si haldi, dher saari hansi." } },
    { id: "e4", kind: "ceremony", name: { en: "Wedding Ceremony", gu: "લગ્નવિધિ", hi: "विवाह संस्कार" }, startsAt: "2027-01-23T18:30:00+05:30", endsAt: null, venue: "Laxmi Vilas Gardens", address: "Nehru Marg, Vadodara", mapsUrl: "https://maps.google.com/?q=Laxmi+Vilas+Palace+Vadodara", dressCode: "Traditional", description: { en: "Saat phere, saat vachan, ek nayi kahani." } },
    { id: "e5", kind: "reception", name: { en: "Reception", gu: "રિસેપ્શન", hi: "रिसेप्शन" }, startsAt: "2027-01-24T19:30:00+05:30", endsAt: "2027-01-24T23:00:00+05:30", venue: "The Grand Ballroom", address: "Race Course Circle, Vadodara", mapsUrl: "https://maps.google.com/?q=Race+Course+Circle+Vadodara", dressCode: "Indo-western", description: { en: "Ek shaam, dher saari duaon ke naam." } },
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
};
