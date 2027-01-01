import type { WeddingData } from "../../engine/types";

/** Sample engagement for the card demos. Invented couple; photos are house samples. */
export const sampleEngagement: WeddingData = {
  groom: { name: { en: "Vivaan", gu: "વિવાન", hi: "विवान" }, parents: { en: "Smt. Nisha & Shri Paresh Desai", gu: "શ્રીમતી નિશા અને શ્રી પરેશ દેસાઈ", hi: "श्रीमती निशा एवं श्री परेश देसाई" } },
  bride: { name: { en: "Anaya", gu: "અનાયા", hi: "अनाया" }, parents: { en: "Smt. Rupal & Shri Ketan Mehta", gu: "શ્રીમતી રૂપલ અને શ્રી કેતન મહેતા", hi: "श्रीमती रूपल एवं श्री केतन मेहता" } },
  date: "2029-02-11",
  city: { en: "Vadodara", gu: "વડોદરા", hi: "वडोदरा" },
  heroImage: null,
  welcome: {},
  story: {},
  invitation: {
    en: "Two families, one promise. Come and bless the beginning.",
    gu: "બે પરિવાર, એક વચન. આ શુભ શરૂઆતને આશીર્વાદ આપવા પધારશો.",
    hi: "दो परिवार, एक वचन। इस शुभ शुरुआत को आशीर्वाद देने पधारें।",
  },
  blessing: null,
  events: [
    {
      id: "ring", kind: "custom", name: { en: "Ring Ceremony", gu: "સગાઈ વિધિ", hi: "सगाई समारोह" },
      startsAt: "2029-02-11T19:00:00+05:30", endsAt: null, venue: "Lakshmi Garden", address: "Gotri Road, Vadodara",
      mapsUrl: "https://maps.google.com/?q=Gotri+Road+Vadodara", dressCode: null, description: {},
    },
  ],
  venue: null,
  gallery: [],
  families: [{ title: { en: "Desai & Mehta families", gu: "દેસાઈ અને મહેતા પરિવાર", hi: "देसाई एवं मेहता परिवार" }, members: [] }],
  contacts: [{ name: "Paresh Desai", phone: "+919825000000" }],
  music: null,
  rsvp: { enabled: true, deadline: null },
};
