import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { artToken, resolveArtPath, validArtToken } from "@/lib/print-art";
import { sign } from "@/lib/tokens";

const ROOT = path.join(path.sep, "srv", "private-assets", "kankotri");

describe("resolveArtPath", () => {
  it("maps plain names inside the root", () => {
    expect(resolveArtPath("emerald", "garden.webp", ROOT)).toBe(path.join(ROOT, "emerald", "garden.webp"));
    expect(resolveArtPath("bellissimo", "rose-2.webp", ROOT)).toBe(path.join(ROOT, "bellissimo", "rose-2.webp"));
  });
  it("refuses traversal, odd names and other file types", () => {
    for (const [d, f] of [["..", "garden.webp"], ["emerald", "../../.env"], ["emerald", "..%2f..%2f.env"], ["emerald", "a/b.webp"], ["emerald", "garden.png"], ["emerald", ".webp"], ["EMERALD", "garden.webp"], ["emerald", "garden.webp.js"], ["", "x.webp"]]) {
      expect(resolveArtPath(d, f, ROOT), `${d}/${f}`).toBeNull();
    }
  });
});

describe("art token", () => {
  const prev = process.env.TOKEN_SECRET;
  beforeEach(() => void (process.env.TOKEN_SECRET = "test-secret"));
  afterEach(() => void (process.env.TOKEN_SECRET = prev));

  it("accepts a fresh renderer token", () => expect(validArtToken(artToken())).toBe(true));
  it("rejects missing, tampered, expired and wrong-purpose tokens", () => {
    expect(validArtToken(null)).toBe(false);
    expect(validArtToken("")).toBe(false);
    expect(validArtToken(artToken() + "x")).toBe(false);
    expect(validArtToken(artToken(), Date.now() + 11 * 60_000)).toBe(false);
    expect(validArtToken(sign("kankotri:demo", "test-secret", 600))).toBe(false);
    expect(validArtToken(sign("kankotri-art", "other-secret", 600))).toBe(false);
  });
  it("rejects everything when no secret is configured", () => {
    const token = artToken();
    delete process.env.TOKEN_SECRET;
    expect(validArtToken(token)).toBe(false);
  });
});
