import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db/sql";
import { occasionTextSchema, type OccasionText } from "@/lib/occasions";

/** Cache tag for the public occasion list; refresh it when an occasion or a design's occasions change. */
export const occasionsTag = "occasions";

export type PublicOccasion = { slug: string; name: OccasionText; designs: string[] };

const rowSchema = z.object({ slug: z.string(), name: occasionTextSchema, designs: z.array(z.string()) });

/** Active occasions with the keys of their designs, for the marketing site. Empty when they can't be read (also before the migration). */
export async function publicOccasions(): Promise<PublicOccasion[]> {
  "use cache";
  cacheTag(occasionsTag);
  cacheLife("hours");
  if (!process.env.DATABASE_URL) return [];
  try {
    const rows = await sql`
      select o.slug, o.name,
        array(select t.key from templates t where o.slug = any(t.occasions) and t.deleted_at is null) as designs
        from occasions o where o.status = 'active' order by o.sort_order, o.slug`;
    return rows.flatMap((r) => {
      const parsed = rowSchema.safeParse(r);
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return [];
  }
}
