import { describe, expect, it } from "vitest";
import { statsSchema } from "@/features/dashboard/schema";

// Real output of admin_dashboard_stats() captured from a migrated database.
const sample = {
  expiring: [],
  upcoming: [{ id: "d734bf55-90c2-4881-937c-9edf9d2c9b62", city: null, code: "WD-2026-0001", status: "form_sent", bride_name: "Kavya", groom_name: "Dhruv", wedding_date: "2026-12-10" }],
  by_status: { form_sent: 1 },
  customers: 1, inquiries: 0, forms_pending: 0, revenue_paise: 0, active_projects: 1,
  pending_payments: 0, pending_approvals: 0, completed_projects: 0,
};

describe("dashboard stats schema", () => {
  it("parses real function output with partial by_status", () => {
    expect(statsSchema.safeParse(sample).success).toBe(true);
  });
  it("parses an empty database", () => {
    expect(statsSchema.safeParse({ ...sample, upcoming: [], by_status: {} }).success).toBe(true);
  });
  it("rejects unknown statuses", () => {
    expect(statsSchema.safeParse({ ...sample, by_status: { bogus: 1 } }).success).toBe(false);
  });
});
