import "server-only";
import { sql } from "@/lib/db/sql";
import { occasionSchema, weddingOccasion, type Occasion } from "@/lib/occasions";

let ready = false;

/**
 * Whether the occasions migration is applied. Until it is, the app behaves as wedding-only,
 * so the code can be deployed before or after the migration. Only a positive answer is remembered.
 */
export async function occasionsReady(): Promise<boolean> {
  if (ready) return true;
  const [row] = await sql<{ ok: boolean }[]>`select to_regclass('public.occasions') is not null as ok`;
  ready = row?.ok ?? false;
  return ready;
}

/** All occasions in display order, whatever their status. Invalid rows are skipped. */
export async function listOccasions(): Promise<Occasion[]> {
  if (!(await occasionsReady())) return [weddingOccasion];
  const rows = await sql`
    select slug, name, people, date_label, functions, hidden_fields, kankotri, status, sort_order
      from occasions order by sort_order, slug`;
  return rows.flatMap((r) => {
    const parsed = occasionSchema.safeParse(r);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function activeOccasions(): Promise<Occasion[]> {
  return (await listOccasions()).filter((o) => o.status === "active");
}

/** One occasion by slug (any status); an unknown slug gives the wedding. */
export async function getOccasion(slug: string | null | undefined): Promise<Occasion> {
  return (await listOccasions()).find((o) => o.slug === slug) ?? weddingOccasion;
}

/** Keys of the designs offered for an occasion, or null for "no restriction" (before the migration). */
export async function occasionDesigns(slug: string): Promise<string[] | null> {
  if (!(await occasionsReady())) return null;
  const rows = await sql<{ key: string }[]>`select key from templates where ${slug} = any(occasions) and deleted_at is null`;
  return rows.map((r) => r.key);
}
