import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password", () => {
  it("hashes with a random salt and verifies", async () => {
    const a = await hashPassword("shubh-vivah");
    const b = await hashPassword("shubh-vivah");
    expect(a).not.toBe(b);
    expect(await verifyPassword("shubh-vivah", a)).toBe(true);
    expect(await verifyPassword("wrong", a)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
});
