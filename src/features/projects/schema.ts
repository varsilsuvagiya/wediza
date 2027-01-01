import { z } from "zod";
import { eventKinds } from "@/features/inquiries/form-schema";
import { weddingStatuses } from "@/lib/workflow";

const optionalText = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const optionalDate = z
  .string()
  .trim()
  .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date")
  .transform((v) => v || null);
const optionalUuid = z
  .string()
  .trim()
  .refine((v) => !v || z.string().uuid().safeParse(v).success, "Invalid selection")
  .transform((v) => v || null);
const httpsUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => !v || /^https:\/\/\S+$/.test(v), "Must be an https:// link")
  .transform((v) => v || null);

export const projectSchema = z.object({
  customer_id: z.string().uuid("Choose a customer"),
  /** Null: not submitted (the wedding for a new project, unchanged for an existing one). The action checks that it is active. */
  occasion: z.string().trim().max(40).default("").transform((v) => v || null),
  package_id: optionalUuid,
  bride_name: optionalText(120),
  groom_name: optionalText(120),
  wedding_date: optionalDate,
  city: optionalText(100),
  delivery_deadline: optionalDate,
  primary_language: z.enum(["en", "gu", "hi"]),
  languages: z.array(z.enum(["en", "gu", "hi"])).min(1, "Choose at least one language"),
  internal_notes: optionalText(10000),
});
export const projectKeys = ["customer_id", "occasion", "package_id", "bride_name", "groom_name", "wedding_date", "city", "delivery_deadline", "primary_language", "internal_notes"] as const;

export const statusChangeSchema = z.object({
  status: z.enum(weddingStatuses),
  note: z.string().trim().max(1000).optional(),
});

/** Event times are entered in IST (the studio and its weddings are in India). */
export function istToIso(date: string | null, time: string | null): string | null {
  if (!date) return null;
  return `${date}T${time || "00:00"}:00+05:30`;
}

/** ISO timestamp → { date, time } in IST for form inputs. */
export function isoToIst(iso: string | null): { date: string; time: string } {
  if (!iso) return { date: "", time: "" };
  const d = new Date(new Date(iso).getTime() + 330 * 60_000);
  const s = d.toISOString();
  return { date: s.slice(0, 10), time: s.slice(11, 16) };
}

const time = z
  .string()
  .trim()
  .refine((v) => !v || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Use HH:MM")
  .transform((v) => v || null);

export const eventFormSchema = z
  .object({
    kind: z.enum(eventKinds),
    name_en: z.string().trim().min(1, "Name is required").max(80),
    name_gu: optionalText(80),
    name_hi: optionalText(80),
    date: optionalDate,
    start_time: time,
    end_time: time,
    venue_name: optionalText(200),
    address: optionalText(500),
    maps_url: httpsUrl,
    dress_code: optionalText(200),
    description: optionalText(2000),
    tagline: optionalText(80),
    image_upload_id: optionalUuid,
    // Dynamic lists arrive as JSON strings from hidden inputs.
    program: z
      .string()
      .default("[]")
      .transform((v, ctx) => {
        try {
          const r = z.array(z.object({ time: z.string().trim().min(1).max(40), title: z.string().trim().min(1).max(120) })).max(12).safeParse(JSON.parse(v || "[]"));
          if (r.success) return r.data;
        } catch {}
        ctx.addIssue({ code: "custom", message: "Check the programme items" });
        return [];
      }),
    colors: z
      .string()
      .default("[]")
      .transform((v, ctx) => {
        try {
          const r = z.array(z.object({ name: z.string().trim().min(1).max(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(8).safeParse(JSON.parse(v || "[]"));
          if (r.success) return r.data;
        } catch {}
        ctx.addIssue({ code: "custom", message: "Check the colours" });
        return [];
      }),
  })
  .refine((e) => !(e.start_time && e.end_time) || e.end_time >= e.start_time, { message: "Ends before it starts", path: ["end_time"] });

export const eventKeys = ["kind", "name_en", "name_gu", "name_hi", "date", "start_time", "end_time", "venue_name", "address", "maps_url", "dress_code", "description", "tagline", "image_upload_id", "program", "colors"] as const;

export function eventRow(e: z.output<typeof eventFormSchema>) {
  const name: Record<string, string> = { en: e.name_en };
  if (e.name_gu) name.gu = e.name_gu;
  if (e.name_hi) name.hi = e.name_hi;
  return {
    kind: e.kind,
    name,
    starts_at: istToIso(e.date, e.start_time),
    ends_at: e.end_time ? istToIso(e.date, e.end_time) : null,
    venue_name: e.venue_name,
    address: e.address,
    maps_url: e.maps_url,
    dress_code: e.dress_code,
    description: e.description ? { en: e.description } : {},
    image_upload_id: e.image_upload_id,
    details: {
      ...(e.tagline ? { tagline: { en: e.tagline } } : {}),
      program: e.program.map((it) => ({ time: it.time, title: { en: it.title } })),
      colors: e.colors,
    },
  };
}
