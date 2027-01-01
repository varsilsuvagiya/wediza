import type { WeddingData } from "../../engine/types";

/** Sample baby shower for the card demos. Invented family. The mother is the first person (see the occasion's people). */
export const sampleBabyShower: WeddingData = {
  groom: { name: { en: "Meera", gu: "મીરા", hi: "मीरा" } },
  bride: { name: { en: "Rohan", gu: "રોહન", hi: "रोहन" } },
  date: "2029-01-21",
  city: { en: "Surat", gu: "સુરત", hi: "सूरत" },
  heroImage: null,
  welcome: {},
  story: {},
  invitation: {
    en: "Come bless the mother and the little one we are waiting for.",
    gu: "માતા અને આવનાર બાળકને આશીર્વાદ આપવા પધારશો.",
    hi: "माँ और आने वाले शिशु को आशीर्वाद देने पधारें।",
  },
  blessing: null,
  events: [
    {
      id: "shower", kind: "custom", name: {}, startsAt: "2029-01-21T11:00:00+05:30", endsAt: null,
      venue: "Parijat Hall", address: "Ghod Dod Road, Surat", mapsUrl: "https://maps.google.com/?q=Ghod+Dod+Road+Surat",
      dressCode: null, description: {},
    },
  ],
  venue: null,
  gallery: [],
  families: [{ title: { en: "The Kapadia family", gu: "કાપડિયા પરિવાર", hi: "कापड़िया परिवार" }, members: [] }],
  contacts: [{ name: "Jagruti Kapadia", phone: "+919825000011" }],
  music: null,
  rsvp: { enabled: true, deadline: null },
};
