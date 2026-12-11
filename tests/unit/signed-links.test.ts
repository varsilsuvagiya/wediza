import { describe, expect, it } from "vitest";
import { freshenStyle, isStale, linkExpiry, linkKey, toFreshMap } from "@/lib/signed-links";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const link = (path: string, issued: Date, expires = 300) => `https://acct.r2.cloudflarestorage.com${path}?X-Amz-Date=${stamp(issued)}&X-Amz-Expires=${expires}&X-Amz-Signature=abc`;
const NOW = new Date("2026-12-11T12:00:00Z");

describe("linkExpiry / isStale", () => {
  it("reads the expiry from the link itself", () => {
    expect(linkExpiry(link("/b/k.jpg", NOW))).toBe(NOW.getTime() + 300_000);
    expect(linkExpiry("https://example.com/plain.jpg")).toBeNull();
    expect(linkExpiry("not a url")).toBeNull();
    expect(linkExpiry("https://x.com/a?X-Amz-Date=bad&X-Amz-Expires=300")).toBeNull();
  });
  it("calls a link stale a little before it dies, never an ordinary link", () => {
    const u = link("/b/k.jpg", NOW);
    expect(isStale(u, NOW.getTime() + 100_000)).toBe(false);
    expect(isStale(u, NOW.getTime() + 260_000)).toBe(true); // within the 45 s margin
    expect(isStale(u, NOW.getTime() + 400_000)).toBe(true);
    expect(isStale("https://example.com/plain.jpg", NOW.getTime() + 9e9)).toBe(false);
  });
});

describe("keys and maps", () => {
  it("identify the object, not the signature", () => {
    expect(linkKey(link("/b/k.jpg", NOW))).toBe(linkKey(link("/b/k.jpg", new Date(NOW.getTime() + 999_000))));
    expect(linkKey(link("/b/k.jpg", NOW))).not.toBe(linkKey(link("/b/other.jpg", NOW)));
    expect(toFreshMap([link("/b/a.jpg", NOW), link("/b/b.jpg", NOW)]).size).toBe(2);
  });
});

describe("freshenStyle", () => {
  const later = new Date(NOW.getTime() + 600_000);
  const stale = link("/b/hero.jpg", NOW);
  const fresh = link("/b/hero.jpg", later);
  const map = toFreshMap([fresh]);
  it("replaces only stale links in a CSS value, keeping the quoting", () => {
    expect(freshenStyle(`background-image: url("${stale}"); color: red`, map, later.getTime())).toBe(`background-image: url("${fresh}"); color: red`);
    expect(freshenStyle(`background:url(${stale}) center / cover`, map, later.getTime())).toBe(`background:url(${fresh}) center / cover`);
  });
  it("leaves fresh links, unknown links and non-link values alone", () => {
    expect(freshenStyle(`background-image: url("${fresh}")`, map, later.getTime())).toBeNull();
    expect(freshenStyle(`background-image: url("${link("/b/unknown.jpg", NOW)}")`, map, later.getTime())).toBeNull();
    expect(freshenStyle("color: red; background: linear-gradient(#fff, #000)", map, later.getTime())).toBeNull();
    expect(freshenStyle("background: url(data:image/png;base64,AAAA)", map, later.getTime())).toBeNull();
  });
});
