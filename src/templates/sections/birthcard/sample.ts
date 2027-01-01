import type { L10n, WeddingData } from "../../engine/types";
import type { BirthcardKey } from "./keys";

const L = (en: string, gu: string, hi: string): L10n => ({ en, gu, hi });

/** The parents each card's demo shows. All invented. The cards never print a baby's name. */
const families: Record<BirthcardKey, L10n> = {
  "bb-neelambar": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-rui": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-yuvraj": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-jhumar": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-savaari": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-gubbaro": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-kurinji": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-dori": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-orado": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-jhablu": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-meghdhanush": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-nakshatra": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-timi": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-udaan": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-varta": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-akshar": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-pagla": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-chokdi": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-limdo": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-pehlo-ank": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-boganvel": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-rajkumari": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-phugga": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-patangiyu": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-chandrika": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-satrangi": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-hansini": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-sasli": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-kusum": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-swapna": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-komal": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-ramtu-ghar": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-vihar": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-kumkum": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-padmak": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
  "bb-parikatha": L("Kinjal and Mihir Desai", "કિંજલ અને મિહિર દેસાઈ", "किंजल और मिहिर देसाई"),
  "bb-gulistan": L("Pooja and Chirag Mehta", "પૂજા અને ચિરાગ મહેતા", "पूजा और चिराग मेहता"),
  "bb-namaste": L("Nidhi and Parag Trivedi", "નિધિ અને પરાગ ત્રિવેદી", "निधि और पराग त्रिवेदी"),
  "bb-akashganga": L("Avani and Kunal Shah", "અવની અને કુણાલ શાહ", "अवनी और कुणाल शाह"),
  "bb-chhabi": L("Hiral and Jay Solanki", "હિરલ અને જય સોલંકી", "हिरल और जय सोलंकी"),
};

/** Sample birth announcement with a small welcome party. Invented names, place and number. */
export function sampleBirthFor(key: BirthcardKey): WeddingData {
  return {
    groom: { name: {}, parents: families[key] },
    bride: { name: {} },
    date: "2026-11-14",
    city: L("Ahmedabad", "અમદાવાદ", "अहमदाबाद"),
    heroImage: null,
    welcome: {},
    story: {},
    invitation: L("Our hearts are full and our home is a little louder.", "અમારું ઘર હવે નાનકડી કિલકારીઓથી ગુંજે છે.", "हमारा घर अब नन्ही किलकारियों से गूँज रहा है।"),
    blessing: null,
    events: [
      {
        id: "welcome", kind: "custom", name: {}, startsAt: "2026-12-06T17:00:00+05:30", endsAt: null,
        venue: "Amrakunj Hall", address: "Satellite Road, Ahmedabad", mapsUrl: "https://maps.google.com/?q=Satellite+Road+Ahmedabad",
        dressCode: null, description: {},
      },
    ],
    venue: null,
    gallery: [],
    families: [],
    contacts: [{ name: "Mihir", phone: "+919825000014" }],
    music: null,
    rsvp: { enabled: true, deadline: null },
    birth: { time: "06:42", weight: L("3.1 kg", "3.1 કિલો", "3.1 किलो"), length: L("50 cm", "50 સેમી", "50 सेमी") },
  };
}
