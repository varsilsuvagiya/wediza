/**
 * What kind of client is this? Decided from the User-Agent alone, so it is only a hint: scripted clients and AI
 * crawlers are refused on wedding pages, search engines and link previews are welcome, everything else is a browser.
 */
export type AgentKind = "empty" | "scripted" | "search" | "preview" | "browser";

/** Scripted HTTP clients and AI/SEO crawlers that have no business on wedding pages or samples. */
export const SCRAPER_UA =
  /\b(curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|libwww-perl|axios|node-fetch|undici|httpclient|php\/|colly|gptbot|ccbot|claudebot|claude-web|anthropic-ai|bytespider|perplexitybot|amazonbot|diffbot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|dataforseobot|imagesiftbot|omgili|meta-externalagent|cohere-ai|headlesschrome|phantomjs|puppeteer|playwright|selenium)\b/i;

/** Google and Bing crawlers (verified by reverse DNS before they are trusted, see crawlers.ts). */
export const SEARCH_UA = /\b(googlebot|google-inspectiontool|googleother|bingbot|msnbot|adidxbot|bingpreview)\b/i;

/** Link-preview fetchers: WhatsApp, Facebook, Messenger, Telegram, X, LinkedIn, Slack, Discord. Never scored as scrapers. */
export const PREVIEW_UA = /\b(whatsapp|facebookexternalhit|facebot|meta-externalfetcher|twitterbot|telegrambot|linkedinbot|slackbot|slack-imgproxy|discordbot|skypeuripreview)\b/i;

export function classifyAgent(ua: string | null | undefined): AgentKind {
  const u = (ua ?? "").trim();
  if (!u) return "empty";
  if (SEARCH_UA.test(u)) return "search";
  if (PREVIEW_UA.test(u)) return "preview";
  if (SCRAPER_UA.test(u)) return "scripted";
  return "browser";
}

/** Real browsers send a language and fetch metadata; many scripts do not. A weak signal, worth a few points only. */
export function lacksBrowserSignals(h: Headers): boolean {
  return !h.get("accept-language") && !h.get("sec-fetch-mode") && !h.get("sec-ch-ua");
}
