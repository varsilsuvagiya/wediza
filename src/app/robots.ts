import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** AI crawlers and bulk scrapers that are refused everywhere. */
const blockedBots = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "anthropic-ai", "Claude-Web", "CCBot",
  "Google-Extended", "PerplexityBot", "Bytespider", "Amazonbot", "Applebot-Extended", "FacebookBot",
  "meta-externalagent", "Diffbot", "ImagesiftBot", "Omgilibot", "cohere-ai", "AhrefsBot", "SemrushBot", "MJ12bot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: blockedBots, disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/f/", "/p/", "/print/"] },
    ],
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
