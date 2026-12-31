import type { WeddingData } from "../../engine/types";
import { kankotriContentOf } from "./content";

/** The traditional card opens with a Hindu invocation and Ganesh by default; these designs open in their own faith. */
const bismillah = { en: "Bismillah ir-Rahman ir-Rahim", gu: "બિસ્મિલ્લાહિર રહમાનિર રહીમ", hi: "बिस्मिल्लाहिर रहमानिर रहीम" };
const jaiJinendra = { en: "|| Jai Jinendra ||", gu: "॥ જય જિનેન્દ્ર ॥", hi: "॥ जय जिनेन्द्र ॥" };
const muslimLead = {
  en: "With the grace and blessings of Allah, we joyfully announce the wedding of our beloved child",
  gu: "અલ્લાહ તઆલાની રહેમત અને કરમથી, સહર્ષ ખુશાલી સાથ જણાવવાનું કે અમારા વહાલા સંતાન",
  hi: "अल्लाह तआला की रहमत और करम से, सहर्ष सूचित करते हैं कि हमारी प्यारी संतान",
};
const openings: Record<string, { invocation: typeof bismillah; lead?: typeof muslimLead }> = {
  andaaz: { invocation: bismillah, lead: muslimLead },
  jannatbagh: { invocation: bismillah, lead: muslimLead },
  aaras: { invocation: jaiJinendra },
};

/** Fills the opening for the design's faith where the admin has written no invocation of their own. */
export function withFaithOpening(design: string, data: WeddingData): WeddingData {
  const opening = openings[design];
  const card = data.kankotri ?? kankotriContentOf(null);
  if (!opening || card.invocations.length) return data;
  const { invocation, lead } = opening;
  const own = <T extends object>(value: T, fallback: T) => (Object.values(value).some(Boolean) ? value : fallback);
  return {
    ...data,
    kankotri: {
      ...card,
      invocations: [invocation],
      invitation: { ...card.invitation, invocation: own(card.invitation.invocation, invocation), lead: lead ? own(card.invitation.lead, lead) : card.invitation.lead },
      events: { ...card.events, invocation: own(card.events.invocation, invocation) },
      family: { ...card.family, invocation: own(card.family.invocation, invocation) },
      deity: card.deity.image ? card.deity : { ...card.deity, kind: "none" },
    },
  };
}
