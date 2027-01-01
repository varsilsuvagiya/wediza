import type { L10n, WeddingData } from "../../engine/types";
import type { BizcardKey } from "./keys";

const L = (en: string, gu: string, hi: string): L10n => ({ en, gu, hi });

/** The business each card's demo shows: name, what it is. All invented. */
const shops: Record<BizcardKey, [name: L10n, category: L10n]> = {
  "go-shutter": [L("Umang Stores", "ઉમંગ સ્ટોર્સ", "उमंग स्टोर्स"), L("Everything for your home", "ઘરની દરેક જરૂરિયાત", "घर की हर ज़रूरत")],
  "go-shubh-labh": [L("Navkar Traders", "નવકાર ટ્રેડર્સ", "नवकार ट्रेडर्स"), L("Wholesale and retail", "હોલસેલ અને રિટેલ", "थोक और खुदरा")],
  "go-jhalar": [L("Roshni Lights", "રોશની લાઇટ્સ", "रोशनी लाइट्स"), L("Lighting showroom", "લાઇટિંગ શોરૂમ", "लाइटिंग शोरूम")],
  "go-anavaran": [L("Aaryan Motors", "આર્યન મોટર્સ", "आर्यन मोटर्स"), L("Luxury car showroom", "લક્ઝરી કાર શોરૂમ", "लक्ज़री कार शोरूम")],
  "go-nagada": [L("Mangal Emporium", "મંગલ એમ્પોરિયમ", "मंगल एम्पोरियम"), L("The family store", "આખા પરિવારનો સ્ટોર", "पूरे परिवार का स्टोर")],
  "go-jajam": [L("Hotel Rajvant", "હોટેલ રાજવંત", "होटल राजवंत"), L("Rooms and banquets", "રૂમ્સ અને બેન્ક્વેટ", "कमरे और बैंक्वेट")],
  "go-atishbaji": [L("Digi Plaza", "ડિજી પ્લાઝા", "डिजी प्लाज़ा"), L("Electronics megastore", "ઇલેક્ટ્રોનિક્સ મેગાસ્ટોર", "इलेक्ट्रॉनिक्स मेगास्टोर")],
  "go-pagdi": [L("Virasat Menswear", "વિરાસત મેન્સવેર", "विरासत मेन्सवियर"), L("Sherwanis and suits", "શેરવાની અને સૂટ", "शेरवानी और सूट")],
  "go-sikko": [L("Dhanvriddhi Finserv", "ધનવૃદ્ધિ ફિનસર્વ", "धनवृद्धि फिनसर्व"), L("Investments and insurance", "રોકાણ અને વીમો", "निवेश और बीमा")],
  "go-genda": [L("Gokul Hardware", "ગોકુલ હાર્ડવેર", "गोकुल हार्डवेयर"), L("Tools, paints and fittings", "ટૂલ્સ, પેઇન્ટ અને ફિટિંગ્સ", "टूल्स, पेंट और फिटिंग्स")],
  "go-addo": [L("Kitli Café", "કીટલી કાફે", "कीटली कैफ़े"), L("Chai, toast and talk", "ચા, ટોસ્ટ અને વાતો", "चाय, टोस्ट और बातें")],
  "go-kaatar": [L("Studio Silai", "સ્ટુડિયો સિલાઈ", "स्टूडियो सिलाई"), L("Made-to-measure boutique", "માપ પ્રમાણેનું બુટિક", "नाप के कपड़ों का बुटीक")],
  "go-rajnigandha": [L("Maitri Wellness", "મૈત્રી વેલનેસ", "मैत्री वेलनेस"), L("Yoga and wellness studio", "યોગ અને વેલનેસ સ્ટુડિયો", "योग और वेलनेस स्टूडियो")],
  "go-aaino": [L("Nikhaar Salon", "નિખાર સલૂન", "निखार सैलून"), L("Hair, skin and make-up", "હેર, સ્કિન અને મેકઅપ", "हेयर, स्किन और मेकअप")],
  "go-hansdi": [L("Kavya Jewellers", "કાવ્યા જ્વેલર્સ", "काव्या ज्वेलर्स"), L("Gold, diamond and polki", "સોનું, હીરા અને પોલકી", "सोना, हीरा और पोल्की")],
  "go-dukaan": [L("Pol Pantry", "પોળ પેન્ટ્રી", "पोल पेंट्री"), L("Gujarati snacks and pickles", "ગુજરાતી નાસ્તા અને અથાણાં", "गुजराती नाश्ता और अचार")],
  "go-sarnamu": [L("Northline Infotech", "નોર્થલાઇન ઇન્ફોટેક", "नॉर्थलाइन इन्फोटेक"), L("Software and cloud services", "સોફ્ટવેર અને ક્લાઉડ સેવાઓ", "सॉफ्टवेयर और क्लाउड सेवाएँ")],
  "go-thali": [L("Rasoi Ghar", "રસોઈ ઘર", "रसोई घर"), L("Gujarati thali restaurant", "ગુજરાતી થાળી રેસ્ટોરન્ટ", "गुजराती थाली रेस्टोरेंट")],
  "go-tamba": [L("Dwar Design Studio", "દ્વાર ડિઝાઇન સ્ટુડિયો", "द्वार डिज़ाइन स्टूडियो"), L("Architecture and interiors", "આર્કિટેક્ચર અને ઇન્ટિરિયર", "आर्किटेक्चर और इंटीरियर")],
  "go-bhatti": [L("Garam Bakery", "ગરમ બેકરી", "गरम बेकरी"), L("Fresh bread, twice a day", "દિવસમાં બે વાર તાજી બ્રેડ", "दिन में दो बार ताज़ी ब्रेड")],
  "go-smit": [L("Smit Dental Care", "સ્મિત ડેન્ટલ કેર", "स्मित डेंटल केयर"), L("Dental and implant clinic", "ડેન્ટલ અને ઇમ્પ્લાન્ટ ક્લિનિક", "डेंटल और इम्प्लांट क्लिनिक")],
  "go-safar": [L("Jay Ambe Petroleum", "જય અંબે પેટ્રોલિયમ", "जय अंबे पेट्रोलियम"), L("Petrol, diesel and CNG", "પેટ્રોલ, ડીઝલ અને CNG", "पेट्रोल, डीज़ल और CNG")],
  "go-vijli": [L("Vega EV Station", "વેગા EV સ્ટેશન", "वेगा EV स्टेशन"), L("Fast charging, day and night", "દિવસ-રાત ફાસ્ટ ચાર્જિંગ", "दिन-रात फास्ट चार्जिंग")],
  "go-aarogya": [L("Sanjeevan Hospital", "સંજીવન હોસ્પિટલ", "संजीवन हॉस्पिटल"), L("Multi-speciality hospital", "મલ્ટી-સ્પેશિયાલિટી હોસ્પિટલ", "मल्टी-स्पेशियलिटी हॉस्पिटल")],
  "go-thaan": [L("Resham Textiles", "રેશમ ટેક્સટાઇલ્સ", "रेशम टेक्सटाइल्स"), L("Dress materials and suiting", "ડ્રેસ મટિરિયલ અને સૂટિંગ", "ड्रेस मटेरियल और सूटिंग")],
  "go-najar": [L("Drishti Eye Clinic", "દૃષ્ટિ આઇ ક્લિનિક", "दृष्टि आई क्लिनिक"), L("Eye care and optical", "આંખની સંભાળ અને ચશ્મા", "आँखों की देखभाल और चश्मे")],
  "go-mithai": [L("Madhuram Sweets", "મધુરમ સ્વીટ્સ", "मधुरम स्वीट्स"), L("Sweets and farsan", "મીઠાઈ અને ફરસાણ", "मिठाई और नमकीन")],
  "go-ghau": [L("Kanak Bakehouse", "કનક બેકહાઉસ", "कनक बेकहाउस"), L("Artisan breads and cakes", "આર્ટિઝન બ્રેડ અને કેક", "आर्टिसन ब्रेड और केक")],
  "go-nankhatai": [L("Nani's Biscuits", "નાનીના બિસ્કિટ", "नानी के बिस्किट"), L("Home-baked nankhatai", "ઘરે બનાવેલી નાનખટાઈ", "घर की बनी नानखटाई")],
  "go-bandhej": [L("Gulnar Sarees", "ગુલનાર સાડીઝ", "गुलनार साड़ीज़"), L("Bandhani and patola", "બાંધણી અને પટોળાં", "बांधनी और पटोला")],
  "go-dava": [L("Arogya Medicals", "આરોગ્ય મેડિકલ્સ", "आरोग्य मेडिकल्स"), L("Pharmacy and wellness", "દવા અને આરોગ્ય", "दवा और स्वास्थ्य")],
  "go-dhingli": [L("Chhota Packet", "છોટા પેકેટ", "छोटा पैकेट"), L("Clothes for ages 0 to 12", "0 થી 12 વર્ષનાં કપડાં", "0 से 12 साल के कपड़े")],
  "go-chashma": [L("Nazar Optics", "નજર ઓપ્ટિક્સ", "नज़र ऑप्टिक्स"), L("Spectacles and lenses", "ચશ્મા અને લેન્સ", "चश्मे और लेंस")],
};

/** Sample grand opening of each card's own kind of business. Invented names, place and number. */
export function sampleBusinessFor(key: BizcardKey): WeddingData {
  const [name, category] = shops[key];
  return {
    groom: { name },
    bride: { name: {} },
    date: "2029-10-18",
    city: L("Ahmedabad", "અમદાવાદ", "अहमदाबाद"),
    heroImage: null,
    welcome: {},
    story: {},
    invitation: L("Come and be part of our first day.", "અમારા પહેલા દિવસે આપ જરૂર પધારશો.", "हमारे पहले दिन आप ज़रूर पधारें।"),
    blessing: null,
    events: [
      {
        id: "opening", kind: "custom", name: {}, startsAt: "2029-10-18T10:30:00+05:30", endsAt: null,
        venue: "12, Sopan Arcade", address: "C. G. Road, Ahmedabad", mapsUrl: "https://maps.google.com/?q=C+G+Road+Ahmedabad",
        dressCode: null, description: {},
      },
    ],
    venue: null,
    gallery: [],
    families: [],
    contacts: [{ name: "Hetal Parmar", phone: "+919825000012" }],
    music: null,
    rsvp: { enabled: true, deadline: null },
    business: { category, owner: L("The Parmar family", "પરમાર પરિવાર", "परमार परिवार") },
  };
}
