import { eventKindLabels, type EventInput, type Localized, type SubmissionData } from "./form-schema";

/** Event local date/time in India → ISO timestamp with +05:30 offset. */
function istTimestamp(date: string | undefined, time: string | undefined): string | null {
  if (!date) return null;
  return `${date}T${time || "00:00"}:00+05:30`;
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

/**
 * Map a validated inquiry submission to wedding + event rows.
 * `eventNames`: the form's suggested functions, so a picked one is saved in all three languages.
 * Pure function (unit-tested); the database function performs the inserts atomically.
 */
export function mapSubmissionToWedding(data: SubmissionData, eventNames: Localized[] = []) {
  const languages = Array.isArray(data.languages) && data.languages.length ? (data.languages as string[]) : ["en"];
  const primary = languages.includes("gu") ? "gu" : languages.includes("hi") ? "hi" : "en";

  // Asked only by the grand opening form (see formForOccasion).
  const business = {
    category: str(data.business_category), tagline: str(data.business_tagline), owner: str(data.business_owner), chief_guest: str(data.chief_guest),
    inauguration: str(data.inauguration), offer: str(data.opening_offer), website: str(data.website), social: str(data.social_link),
  };

  // Asked only by the birth announcement form. The time of birth is the form's wedding_time.
  const birth = { gender: str(data.baby_gender), weight: str(data.birth_weight), length: str(data.birth_length), grandparents: str(data.baby_grandparents) };

  const wedding = {
    bride_name: str(data.bride_name),
    groom_name: str(data.groom_name),
    wedding_date: str(data.wedding_date) ?? "",
    city: str(data.city),
    languages,
    primary_language: primary,
    content: {
      families: { bride_parents: str(data.bride_parents), groom_parents: str(data.groom_parents) },
      contact: { person: str(data.contact_person), phone: str(data.phone), email: str(data.email) },
      venue: { name: str(data.venue_name), address: str(data.venue_address), maps_url: str(data.maps_url), time: str(data.wedding_time) },
      design: { styles: Array.isArray(data.styles) ? data.styles : [], colors: str(data.color_palette) },
      music: str(data.music),
      message: str(data.special_message),
      requirements: str(data.custom_requirements),
      ...(Object.values(business).some(Boolean) && { business }),
      ...(Object.values(birth).some(Boolean) && { birth }),
    },
  };

  const eventName = (e: EventInput): Partial<Localized> & { en: string } => {
    if (e.kind !== "custom" || !e.name) return { en: eventKindLabels[e.kind].en };
    return eventNames.find((n) => n.en === e.name) ?? { en: e.name };
  };

  const events = ((data.events as EventInput[] | undefined) ?? []).map((e) => ({
    kind: e.kind,
    name: eventName(e),
    starts_at: istTimestamp(e.date, e.start_time),
    ends_at: e.end_time ? istTimestamp(e.date, e.end_time) : null,
    venue_name: e.venue || null,
    address: e.address || null,
    maps_url: e.maps_url || null,
    description: e.description ? { en: e.description } : {},
    dress_code: e.dress_code || null,
  }));

  return { wedding, events };
}
