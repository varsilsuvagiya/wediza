import { z } from "zod";
import { BIRTH_OCCASION, BUSINESS_OCCASION, DEFAULT_OCCASION, personColumns, type Occasion, type OccasionText } from "@/lib/occasions";

/**
 * Inquiry form definition.
 * The default form lives in code; when the admin sends a form, a configured copy
 * (fields enabled/required toggled) is frozen into inquiry_forms.schema_snapshot.
 * Server-side validation is generated from that snapshot, so the customer can never
 * submit fields the admin didn't ask for.
 */

export const formLocales = ["en", "gu", "hi"] as const;
export type FormLocale = (typeof formLocales)[number];
export type Localized = Record<FormLocale, string>;

export type FieldType =
  | "text" | "textarea" | "email" | "phone" | "date" | "time" | "url"
  | "select" | "multiselect" | "files" | "events";

export type FieldDef = {
  key: string;
  type: FieldType;
  label: Localized;
  help?: Localized;
  enabled: boolean;
  required: boolean;
  options?: { value: string; label: Localized }[];
  /** events only: suggested functions of a non-wedding occasion. Absent: the wedding `eventKinds`. Saved as kind "custom" with the English name. */
  eventNames?: Localized[];
  /** files only */
  maxFiles?: number;
  uploadKind?: "couple" | "family" | "reference" | "event" | "music" | "custom";
};

export type SectionDef = { key: string; title: Localized; fields: FieldDef[] };
export type FormSchema = { version: 1; sections: SectionDef[] };

const L = (en: string, gu: string, hi: string): Localized => ({ en, gu, hi });

export const eventKinds = ["haldi", "mehndi", "garba", "sangeet", "ceremony", "reception", "custom"] as const;
export const eventKindLabels: Record<(typeof eventKinds)[number], Localized> = {
  haldi: L("Haldi", "પીઠી", "हल्दी"),
  mehndi: L("Mehndi", "મહેંદી", "मेहंदी"),
  garba: L("Garba / Raas", "ગરબા / રાસ", "गरबा / रास"),
  sangeet: L("Sangeet", "સંગીત સંધ્યા", "संगीत"),
  ceremony: L("Wedding ceremony", "લગ્નવિધિ", "विवाह संस्कार"),
  reception: L("Reception", "રિસેપ્શન", "रिसेप्शन"),
  custom: L("Other function", "અન્ય પ્રસંગ", "अन्य समारोह"),
};

const f = (key: string, type: FieldType, label: Localized, opts: Partial<FieldDef> = {}): FieldDef => ({
  key, type, label, enabled: true, required: false, ...opts,
});

export const defaultFormSchema: FormSchema = {
  version: 1,
  sections: [
    {
      key: "personal",
      title: L("The couple & families", "વર-કન્યા અને પરિવાર", "वर-वधू और परिवार"),
      fields: [
        f("bride_name", "text", L("Bride's full name", "કન્યાનું પૂરું નામ", "वधू का पूरा नाम"), { required: true }),
        f("groom_name", "text", L("Groom's full name", "વરનું પૂરું નામ", "वर का पूरा नाम"), { required: true }),
        f("bride_parents", "text", L("Bride's parents' names", "કન્યાના માતા-પિતાનાં નામ", "वधू के माता-पिता के नाम")),
        f("groom_parents", "text", L("Groom's parents' names", "વરના માતા-પિતાનાં નામ", "वर के माता-पिता के नाम")),
        f("contact_person", "text", L("Contact person", "સંપર્ક વ્યક્તિ", "संपर्क व्यक्ति"), { required: true }),
        f("phone", "phone", L("Phone / WhatsApp", "ફોન / WhatsApp", "फ़ोन / WhatsApp"), { required: true }),
        f("email", "email", L("Email", "ઇમેઇલ", "ईमेल")),
      ],
    },
    {
      key: "wedding",
      title: L("Wedding details", "લગ્નની વિગતો", "विवाह की जानकारी"),
      fields: [
        f("wedding_date", "date", L("Wedding date", "લગ્ન તારીખ", "विवाह तिथि"), { required: true }),
        f("wedding_time", "time", L("Muhurat / time", "મુહૂર્ત / સમય", "मुहूर्त / समय")),
        f("venue_name", "text", L("Venue", "સ્થળ", "स्थल")),
        f("venue_address", "textarea", L("Venue address", "સ્થળનું સરનામું", "स्थल का पता")),
        f("maps_url", "url", L("Google Maps link", "Google Maps લિંક", "Google Maps लिंक")),
        f("city", "text", L("City", "શહેર", "शहर"), { required: true }),
        f("languages", "multiselect", L("Invitation language", "આમંત્રણની ભાષા", "निमंत्रण की भाषा"), {
          required: true,
          options: [
            { value: "gu", label: L("Gujarati", "ગુજરાતી", "गुजराती") },
            { value: "hi", label: L("Hindi", "હિન્દી", "हिंदी") },
            { value: "en", label: L("English", "અંગ્રેજી", "अंग्रेज़ी") },
          ],
        }),
      ],
    },
    {
      key: "events",
      title: L("Functions", "પ્રસંગો", "समारोह"),
      fields: [
        f("events", "events", L("Wedding functions", "લગ્નના પ્રસંગો", "विवाह के समारोह"), {
          help: L(
            "Add each function: Haldi, Mehndi, Garba, Sangeet, ceremony, reception or any other.",
            "દરેક પ્રસંગ ઉમેરો: પીઠી, મહેંદી, ગરબા, સંગીત, લગ્નવિધિ, રિસેપ્શન કે અન્ય.",
            "हर समारोह जोड़ें: हल्दी, मेहंदी, गरबा, संगीत, विवाह, रिसेप्शन या कोई और।",
          ),
        }),
      ],
    },
    {
      key: "design",
      title: L("Design preferences", "ડિઝાઇન પસંદગી", "डिज़ाइन पसंद"),
      fields: [
        f("styles", "multiselect", L("Styles you like", "તમને ગમતી શૈલી", "आपको पसंद शैली"), {
          options: (
            [
              ["traditional", "Traditional", "પરંપરાગત", "पारंपरिक"],
              ["royal", "Royal", "રાજવી", "शाही"],
              ["floral", "Floral", "ફૂલોવાળી", "फूलों वाली"],
              ["minimal", "Minimal", "સાદગીભરી", "सादगी भरी"],
              ["modern", "Modern", "આધુનિક", "आधुनिक"],
              ["luxury", "Luxury", "લક્ઝરી", "लक्ज़री"],
              ["religious", "Religious", "ધાર્મિક", "धार्मिक"],
              ["cinematic", "Cinematic", "સિનેમેટિક", "सिनेमैटिक"],
            ] as const
          ).map(([value, en, gu, hi]) => ({ value, label: L(en, gu, hi) })),
        }),
        f("color_palette", "text", L("Preferred colours", "પસંદગીના રંગ", "पसंदीदा रंग")),
        f("reference_images", "files", L("Reference designs you like", "તમને ગમતી ડિઝાઇનના નમૂના", "पसंद के डिज़ाइन के नमूने"), { maxFiles: 8, uploadKind: "reference" }),
      ],
    },
    {
      key: "photos",
      title: L("Photos & music", "ફોટા અને સંગીત", "फ़ोटो और संगीत"),
      fields: [
        f("couple_photos", "files", L("Bride & groom photographs", "વર-કન્યાના ફોટા", "वर-वधू की तस्वीरें"), { maxFiles: 12, uploadKind: "couple" }),
        f("family_photos", "files", L("Family photographs", "પરિવારના ફોટા", "परिवार की तस्वीरें"), { maxFiles: 8, uploadKind: "family" }),
        f("music", "text", L("Song for the invitation", "આમંત્રણ માટે ગીત", "निमंत्रण के लिए गाना"), {
          help: L("Song name or a YouTube link.", "ગીતનું નામ કે YouTube લિંક.", "गाने का नाम या YouTube लिंक।"),
        }),
      ],
    },
    {
      key: "other",
      title: L("Anything else", "બીજું કંઈ", "और कुछ"),
      fields: [
        f("special_message", "textarea", L("A message for your guests", "મહેમાનો માટે સંદેશ", "मेहमानों के लिए संदेश")),
        f("custom_requirements", "textarea", L("Special requests", "ખાસ વિનંતી", "विशेष अनुरोध")),
      ],
    },
  ],
};

/** Apply admin toggles ({ key: { enabled, required } }) to the default form. Unknown keys are ignored. */
export function configureForm(base: FormSchema, toggles: Record<string, { enabled: boolean; required: boolean }>): FormSchema {
  return {
    ...base,
    sections: base.sections.map((s) => ({
      ...s,
      fields: s.fields.map((field) => {
        const t = toggles[field.key];
        if (!t) return field;
        return { ...field, enabled: t.enabled, required: t.enabled && t.required };
      }),
    })),
  };
}

/** Asked only for a grand opening. The business name itself is the occasion's first person. */
const businessSection: SectionDef = {
  key: "business",
  title: L("About the business", "વ્યવસાય વિશે", "व्यवसाय के बारे में"),
  fields: [
    f("business_category", "text", L("What kind of business is it?", "કયા પ્રકારનો વ્યવસાય છે?", "किस तरह का व्यवसाय है?"), { help: L("For example: jewellery showroom, dental clinic.", "જેમ કે: જ્વેલરી શોરૂમ, ડેન્ટલ ક્લિનિક.", "जैसे: ज्वेलरी शोरूम, डेंटल क्लिनिक।") }),
    f("business_tagline", "text", L("Tagline", "ટેગલાઇન", "टैगलाइन")),
    f("business_owner", "text", L("Who invites (owner or family)", "નિમંત્રક (માલિક કે પરિવાર)", "निवेदक (मालिक या परिवार)")),
    f("chief_guest", "text", L("Chief guest", "મુખ્ય મહેમાન", "मुख्य अतिथि")),
    f("inauguration", "text", L("Ribbon cutting, puja or lamp lighting", "રિબન કાપવી, પૂજા કે દીપ પ્રાગટ્ય", "रिबन काटना, पूजा या दीप प्रज्वलन"), { help: L("Time and by whom, in one line.", "સમય અને કોના હસ્તે, એક લીટીમાં.", "समय और किसके हाथों, एक पंक्ति में।") }),
    f("opening_offer", "text", L("Opening offer", "શુભારંભ ઓફર", "शुभारंभ ऑफ़र")),
    f("website", "url", L("Website", "વેબસાઇટ", "वेबसाइट")),
    f("social_link", "url", L("Instagram or Facebook link", "Instagram કે Facebook લિંક", "Instagram या Facebook लिंक")),
    f("logo", "files", L("Logo", "લોગો", "लोगो"), { maxFiles: 1, uploadKind: "custom" }),
  ],
};

/** Asked only for a birth announcement. */
const birthSection: SectionDef = {
  key: "birth",
  title: L("About the baby", "બાળક વિશે", "शिशु के बारे में"),
  fields: [
    f("baby_gender", "select", L("Boy or girl?", "દીકરો કે દીકરી?", "बेटा या बेटी?"), {
      required: true,
      options: [
        { value: "boy", label: L("Boy", "દીકરો", "बेटा") },
        { value: "girl", label: L("Girl", "દીકરી", "बेटी") },
      ],
    }),
    f("birth_weight", "text", L("Weight", "વજન", "वज़न"), { help: L("For example: 3.1 kg. Leave it empty if you would rather not share it.", "જેમ કે: 3.1 કિલો. ન જણાવવું હોય તો ખાલી રાખો.", "जैसे: 3.1 किलो। न बताना हो तो खाली छोड़ दें।") }),
    f("birth_length", "text", L("Length", "લંબાઈ", "लंबाई"), { help: L("For example: 50 cm.", "જેમ કે: 50 સેમી.", "जैसे: 50 सेमी।") }),
    f("baby_grandparents", "text", L("Grandparents' names", "દાદા-દાદી, નાના-નાનીનાં નામ", "दादा-दादी, नाना-नानी के नाम")),
  ],
};
/** A birth announcement has no venue of its own: a party, if any, is added under "events". */
const notForBirth = ["venue_name", "venue_address", "maps_url"];

/** The default form worded for an occasion. The wedding keeps the original form unchanged. */
export function formForOccasion(o: Occasion): FormSchema {
  if (o.slug === DEFAULT_OCCASION) return defaultFormSchema;
  const full = (t: OccasionText): Localized => L(t.en, t.gu || t.en, t.hi || t.en);
  const join = (t: OccasionText, en: string, gu: string, hi: string) => L(`${t.en}: ${en}`, `${t.gu || t.en}: ${gu}`, `${t.hi || t.en}: ${hi}`);
  const business = o.slug === BUSINESS_OCCASION;
  const birth = o.slug === BIRTH_OCCASION;
  // A birth announcement never prints the baby's name, so the form does not ask for it.
  const people = birth ? [] : o.people.map((p, i) => f(personColumns[i], "text", business ? full(p) : join(p, "full name", "પૂરું નામ", "पूरा नाम"), { required: true }));
  const parentKeys = ["groom_parents", "bride_parents"];
  const parents = o.people.map((p, i) => f(parentKeys[i], "text", birth ? L("Parents' names", "માતા-પિતાનાં નામ", "माता-पिता के नाम") : join(p, "parents' names", "માતા-પિતાનાં નામ", "माता-पिता के नाम")));
  const own = new Set<string>([...personColumns, ...parentKeys]);
  const titles: Record<string, Localized> = {
    personal: business ? L("Business and contact", "વ્યવસાય અને સંપર્ક", "व्यवसाय और संपर्क") : L("People & families", "વ્યક્તિ અને પરિવાર", "व्यक्ति और परिवार"),
    wedding: L(`${o.name.en} details`, `${o.name.gu || o.name.en}ની વિગતો`, `${o.name.hi || o.name.en} की जानकारी`),
  };
  const labels: Record<string, Partial<FieldDef>> = {
    wedding_date: { label: full(o.date_label) },
    couple_photos: { label: L("Photographs", "ફોટા", "तस्वीरें") },
    events: {
      label: L("Functions", "પ્રસંગો", "समारोह"),
      help: L("Add each function of the celebration.", "ઉજવણીનો દરેક પ્રસંગ ઉમેરો.", "उत्सव का हर समारोह जोड़ें।"),
      eventNames: o.functions.map(full),
    },
  };
  if (birth) {
    labels.wedding_time = { label: L("Time of birth", "જન્મનો સમય", "जन्म का समय") };
    labels.couple_photos = { label: L("Baby's photo", "બાળકનો ફોટો", "शिशु की तस्वीर") };
    labels.events = { ...labels.events, label: L("Celebration", "ઉજવણી", "उत्सव"), help: L("Only if you are inviting guests. Otherwise leave it empty.", "મહેમાનોને આમંત્રણ આપવાનું હોય તો જ ભરો, નહીં તો ખાલી રાખો.", "मेहमानों को बुलाना हो तभी भरें, नहीं तो खाली छोड़ दें।") };
  }
  const sections = defaultFormSchema.sections.map((s) => ({
      ...s,
      title: titles[s.key] ?? s.title,
      fields: [...(s.key === "personal" ? [...people, ...parents] : []), ...s.fields.filter((x) => !own.has(x.key) && !(birth && notForBirth.includes(x.key)))].map((x) => ({
        ...x,
        ...labels[x.key],
        enabled: !(o.hidden_fields as string[]).includes(x.key),
      })),
    }));
  return { version: 1, sections: business || birth ? [sections[0], business ? businessSection : birthSection, ...sections.slice(1)] : sections };
}

/** Suggested functions of a form, or undefined for a wedding form (which uses `eventKinds`). */
export function eventNamesOf(schema: FormSchema): Localized[] | undefined {
  return schema.sections.flatMap((s) => s.fields).find((x) => x.type === "events")?.eventNames;
}

export function enabledFields(schema: FormSchema): FieldDef[] {
  return schema.sections.flatMap((s) => s.fields.filter((x) => x.enabled));
}

// ───────────────────────── validation ─────────────────────────

const text = (max: number) => z.string().trim().max(max);
const phoneRe = /^\+?[0-9 ()-]{7,20}$/;
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;

export const eventSchema = z.object({
  kind: z.enum(eventKinds),
  name: text(80).optional().default(""),
  date: z.string().regex(dateRe).or(z.literal("")).default(""),
  start_time: z.string().regex(timeRe).or(z.literal("")).default(""),
  end_time: z.string().regex(timeRe).or(z.literal("")).default(""),
  venue: text(200).default(""),
  address: text(500).default(""),
  maps_url: z.string().trim().url().startsWith("https://").max(1000).or(z.literal("")).default(""),
  description: text(1000).default(""),
  dress_code: text(200).default(""),
});
export type EventInput = z.infer<typeof eventSchema>;

function fieldSchema(field: FieldDef, mode: "draft" | "submit"): z.ZodType {
  const req = mode === "submit" && field.required;
  const optionalString = (s: z.ZodString) => (req ? s.min(1) : s.or(z.literal("")).optional());
  switch (field.type) {
    case "text":
      return optionalString(text(200));
    case "textarea":
      return optionalString(text(3000));
    case "email":
      return req ? z.string().trim().email().max(254) : z.string().trim().email().max(254).or(z.literal("")).optional();
    case "phone":
      return req ? z.string().trim().regex(phoneRe) : z.string().trim().regex(phoneRe).or(z.literal("")).optional();
    case "url":
      return req
        ? z.string().trim().url().startsWith("https://").max(1000)
        : z.string().trim().url().startsWith("https://").max(1000).or(z.literal("")).optional();
    case "date":
      return req ? z.string().regex(dateRe) : z.string().regex(dateRe).or(z.literal("")).optional();
    case "time":
      return req ? z.string().regex(timeRe) : z.string().regex(timeRe).or(z.literal("")).optional();
    case "select": {
      const values = (field.options ?? []).map((o) => o.value) as [string, ...string[]];
      return req ? z.enum(values) : z.enum(values).or(z.literal("")).optional();
    }
    case "multiselect": {
      const values = (field.options ?? []).map((o) => o.value) as [string, ...string[]];
      const arr = z.array(z.enum(values)).max(values.length);
      return req ? arr.min(1) : arr.optional();
    }
    case "files": {
      // Values are upload ids; ownership is verified separately against the uploads table.
      const arr = z.array(z.string().uuid()).max(field.maxFiles ?? 10);
      return req ? arr.min(1) : arr.optional();
    }
    case "events": {
      const arr = z.array(eventSchema).max(20);
      return req ? arr.min(1) : arr.optional();
    }
  }
}

/** Zod schema for one form snapshot. `strict`: unknown keys are rejected. */
export function buildSubmissionSchema(schema: FormSchema, mode: "draft" | "submit") {
  const shape: Record<string, z.ZodType> = {};
  for (const field of enabledFields(schema)) shape[field.key] = fieldSchema(field, mode);
  return z.object(shape).strict();
}

export type SubmissionData = Record<string, unknown>;

/** Runtime check that a stored snapshot really is a FormSchema we can render. */
const localizedZ = z.object({ en: z.string(), gu: z.string(), hi: z.string() });
export const formSchemaZ: z.ZodType<FormSchema> = z.object({
  version: z.literal(1),
  sections: z.array(
    z.object({
      key: z.string(),
      title: localizedZ,
      fields: z.array(
        z.object({
          key: z.string().regex(/^[a-z_]+$/),
          type: z.enum(["text", "textarea", "email", "phone", "date", "time", "url", "select", "multiselect", "files", "events"]),
          label: localizedZ,
          help: localizedZ.optional(),
          enabled: z.boolean(),
          required: z.boolean(),
          options: z.array(z.object({ value: z.string(), label: localizedZ })).optional(),
          eventNames: z.array(localizedZ).max(20).optional(),
          maxFiles: z.number().int().positive().max(30).optional(),
          uploadKind: z.enum(["couple", "family", "reference", "event", "music", "custom"]).optional(),
        }),
      ),
    }),
  ),
});
