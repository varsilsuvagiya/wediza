import { describe, expect, it } from "vitest";
import { classifyAgent, lacksBrowserSignals } from "@/lib/security/agents";
import { isVerifiedSearchCrawler, __clearCrawlerCache } from "@/lib/security/crawlers";
import { clientIpFrom, hashKey, ipKey } from "@/lib/security/ip";

describe("classifyAgent", () => {
  it.each([
    [undefined, "empty"], ["", "empty"], ["   ", "empty"],
    ["curl/8.4.0", "scripted"], ["python-requests/2.31.0", "scripted"], ["Go-http-client/2.0", "scripted"], ["Mozilla/5.0 (compatible; GPTBot/1.1)", "scripted"],
    ["Mozilla/5.0 HeadlessChrome/120.0 Safari/537.36", "scripted"], ["Mozilla/5.0 (X11) Playwright/1.4", "scripted"],
    ["Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "search"], ["Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)", "search"],
    ["WhatsApp/2.24.1 A", "preview"], ["facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "preview"], ["Twitterbot/1.0", "preview"], ["TelegramBot (like TwitterBot)", "preview"], ["Slackbot-LinkExpanding 1.0", "preview"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36", "browser"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1", "browser"],
    ["Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 Instagram 300", "browser"],
  ])("%s -> %s", (ua, kind) => expect(classifyAgent(ua as string | undefined)).toBe(kind));
  it("sees missing browser headers", () => {
    expect(lacksBrowserSignals(new Headers())).toBe(true);
    expect(lacksBrowserSignals(new Headers({ "accept-language": "gu-IN" }))).toBe(false);
    expect(lacksBrowserSignals(new Headers({ "sec-fetch-mode": "navigate" }))).toBe(false);
  });
});

describe("ipKey", () => {
  it.each([
    ["203.0.113.9", "203.0.113.9"],
    ["2001:db8:1:2:3:4:5:6", "2001:db8:1:2::/64"], ["2001:DB8:1:2::1", "2001:db8:1:2::/64"], ["::1", "0:0:0:0::/64"], ["2001:db8::", "2001:db8:0:0::/64"],
    ["::ffff:203.0.113.9", "203.0.113.9"],
    ["not-an-ip", null], ["999.1.1.1", null], ["", null],
  ])("%s -> %s", (ip, key) => expect(ipKey(ip)).toBe(key));
  it("keeps the whole /64 together and separates neighbours", () => {
    expect(ipKey("2001:db8:1:2:aaaa::1")).toBe(ipKey("2001:db8:1:2:bbbb::9"));
    expect(ipKey("2001:db8:1:3::1")).not.toBe(ipKey("2001:db8:1:2::1"));
  });
});

describe("clientIpFrom", () => {
  it("reads the first forwarded address and rejects junk", () => {
    expect(clientIpFrom(new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }))).toBe("203.0.113.9");
    expect(clientIpFrom(new Headers({ "x-forwarded-for": "evil<script>" }))).toBeNull();
    expect(clientIpFrom(new Headers())).toBeNull();
  });
});

describe("hashKey", () => {
  it("is stable, keyed and does not reveal its input", () => {
    expect(hashKey("a@b.co")).toBe(hashKey("a@b.co"));
    expect(hashKey("a@b.co")).not.toBe(hashKey("a@b.cn"));
    expect(hashKey("a@b.co")).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe("isVerifiedSearchCrawler", () => {
  const ok = { reverse: async () => ["crawl-66-249-66-1.googlebot.com"], lookup: async () => [{ address: "66.249.66.1" }] };
  it("accepts a Google address whose name resolves back to it", async () => {
    __clearCrawlerCache();
    expect(await isVerifiedSearchCrawler("66.249.66.1", ok)).toBe(true);
  });
  it("accepts a Bing address", async () => {
    __clearCrawlerCache();
    expect(await isVerifiedSearchCrawler("157.55.39.1", { reverse: async () => ["msnbot-157-55-39-1.search.msn.com"], lookup: async () => [{ address: "157.55.39.1" }] })).toBe(true);
  });
  it("rejects a stranger claiming to be Googlebot", async () => {
    __clearCrawlerCache();
    expect(await isVerifiedSearchCrawler("203.0.113.5", { reverse: async () => ["host.example.com"], lookup: async () => [{ address: "203.0.113.5" }] })).toBe(false);
  });
  it("rejects a Google-looking name that does not resolve back", async () => {
    __clearCrawlerCache();
    expect(await isVerifiedSearchCrawler("203.0.113.6", { reverse: async () => ["fake.googlebot.com"], lookup: async () => [{ address: "66.249.66.1" }] })).toBe(false);
  });
  it("rejects when DNS fails or is slow, and remembers the answer", async () => {
    __clearCrawlerCache();
    let calls = 0;
    const down = { reverse: async () => { calls++; throw new Error("nxdomain"); }, lookup: async () => [] };
    expect(await isVerifiedSearchCrawler("203.0.113.7", down)).toBe(false);
    expect(await isVerifiedSearchCrawler("203.0.113.7", down)).toBe(false);
    expect(calls).toBe(1);
  });
});
