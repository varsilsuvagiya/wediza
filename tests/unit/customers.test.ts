import { describe, expect, it } from "vitest";
import { toE164 } from "@/lib/phone";
import { customerSchema } from "@/features/customers/schema";

describe("toE164", () => {
  it.each([
    ["98250 12345", "+919825012345"],
    ["098250-12345", "+919825012345"],
    ["+91 98250 12345", "+919825012345"],
    ["+1 (416) 555-0199", "+14165550199"],
    ["0014165550199", "+14165550199"],
  ])("%s → %s", (input, out) => expect(toE164(input)).toBe(out));
  it("rejects junk", () => {
    expect(toE164("12")).toBeNull();
    expect(toE164("")).toBeNull();
    expect(toE164("abc")).toBeNull();
  });
});

describe("customerSchema", () => {
  const base = { full_name: "Patel Family", phone: "", whatsapp: "", email: "", city: "", source: "", notes: "" };
  it("normalises and nulls empty values", () => {
    const r = customerSchema.parse({ ...base, phone: "9825012345", email: " A@B.IN " });
    expect(r).toMatchObject({ phone: "+919825012345", whatsapp: null, email: "a@b.in", city: null });
  });
  it("rejects bad phone and email", () => {
    expect(customerSchema.safeParse({ ...base, phone: "123" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...base, email: "nope" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...base, full_name: " " }).success).toBe(false);
  });
});
