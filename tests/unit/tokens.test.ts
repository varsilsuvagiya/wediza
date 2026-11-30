import { describe, expect, it } from "vitest";
import { generateToken, hashToken, isWellFormedToken, sign, verify } from "@/lib/tokens";

const SECRET = "x".repeat(32);

describe("tokens", () => {
  it("generates unique well-formed tokens with matching hash", () => {
    const a = generateToken();
    const b = generateToken();
    expect(a.token).not.toBe(b.token);
    expect(isWellFormedToken(a.token)).toBe(true);
    expect(a.hash).toBe(hashToken(a.token));
    expect(a.hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects malformed tokens", () => {
    expect(isWellFormedToken("short")).toBe(false);
    expect(isWellFormedToken(null)).toBe(false);
    expect(isWellFormedToken("a".repeat(42) + "!")).toBe(false);
  });

  it("signs and verifies", () => {
    expect(verify(sign("wedding:123", SECRET, 60), SECRET)).toBe("wedding:123");
  });

  it("rejects tampered, wrong-secret and expired values", () => {
    const v = sign("wedding:123", SECRET, 60);
    const [, exp, sig] = v.split(".");
    expect(verify(`${Buffer.from("wedding:999").toString("base64url")}.${exp}.${sig}`, SECRET)).toBeNull();
    expect(verify(v, "y".repeat(32))).toBeNull();
    expect(verify(sign("a", SECRET, 60, 0), SECRET)).toBeNull();
    expect(verify("garbage", SECRET)).toBeNull();
  });
});
