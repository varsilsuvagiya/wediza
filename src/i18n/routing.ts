import { defineRouting } from "next-intl/routing";

export const locales = ["en", "gu", "hi"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "as-needed", // /about (en), /gu/about, /hi/about
});
