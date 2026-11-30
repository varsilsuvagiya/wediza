import { z } from "zod";
import { toE164 } from "@/lib/phone";

const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .transform((v, ctx) => {
    if (!v) return null;
    const e = toE164(v);
    if (!e) ctx.addIssue({ code: "custom", message: "Enter a valid phone number" });
    return e;
  });

const optionalText = (max: number) => z.string().trim().max(max).transform((v) => v || null);

export const customerSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(200),
  phone: optionalPhone,
  whatsapp: optionalPhone,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email")
    .transform((v) => v || null),
  city: optionalText(100),
  source: optionalText(100),
  notes: optionalText(5000),
});

export type CustomerInput = z.input<typeof customerSchema>;
export type CustomerValues = z.output<typeof customerSchema>;

export type ActionState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; values?: Record<string, string> };

export function formToObject(formData: FormData, keys: readonly string[]): Record<string, string> {
  return Object.fromEntries(keys.map((k) => [k, typeof formData.get(k) === "string" ? String(formData.get(k)) : ""]));
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
