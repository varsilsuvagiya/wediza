import { z } from "zod";
import { weddingStatuses } from "@/lib/workflow";

const count = z.coerce.number().int().nonnegative();
const nullableText = z.string().nullable();

export const statsSchema = z.object({
  customers: count,
  inquiries: count,
  forms_pending: count,
  active_projects: count,
  pending_approvals: count,
  pending_payments: count,
  completed_projects: count,
  revenue_paise: count,
  by_status: z.partialRecord(z.enum(weddingStatuses), count),
  upcoming: z.array(
    z.object({
      id: z.string().uuid(),
      code: z.string(),
      bride_name: nullableText,
      groom_name: nullableText,
      wedding_date: z.string(),
      city: nullableText,
      status: z.enum(weddingStatuses),
    }),
  ),
  expiring: z.array(
    z.object({
      id: z.string().uuid(),
      code: z.string(),
      bride_name: nullableText,
      groom_name: nullableText,
      slug: nullableText,
      expires_at: z.string(),
    }),
  ),
});

export type DashboardStats = z.infer<typeof statsSchema>;
