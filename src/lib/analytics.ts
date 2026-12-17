import { analyticsConfig, isAnalyticsPath } from "@/lib/analytics-config";

/**
 * GA4 helpers for the marketing site. Everything here is a no-op unless GA is configured, the page is a
 * marketing page and the visitor accepted analytics cookies. Never pass personal data (names, phone,
 * email); keys that look like it are dropped anyway.
 */

export type ConsentChoice = "granted" | "denied";
export const CONSENT_COOKIE = "wz_consent";
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
/** Fired on window to reopen the consent banner (footer "Cookie settings"). */
export const CONSENT_OPEN_EVENT = "wz:consent-open";
/** Fired on window after the visitor makes a choice. */
export const CONSENT_CHANGE_EVENT = "wz:consent-change";

type Params = Record<string, string | number | boolean | undefined>;

export type AnalyticsEvents = {
  whatsapp_click: { location: string };
  contact_submit: { location?: string };
  pricing_view_plan: { plan: string };
  cta_click: { location: string; target?: string };
  design_view: { design_key: string; source?: string };
  language_switch: { to: string };
};
export type AnalyticsEvent = keyof AnalyticsEvents;

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    dataLayer?: unknown[];
  }
}

/** Parse the consent cookie out of a Cookie header / document.cookie string. */
export function parseConsent(cookieString: string | null | undefined): ConsentChoice | null {
  if (!cookieString) return null;
  for (const part of cookieString.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === CONSENT_COOKIE) {
      const value = decodeURIComponent(v.join("="));
      return value === "granted" || value === "denied" ? value : null;
    }
  }
  return null;
}

/** Set-Cookie style string for the consent choice (first-party, 1 year, SameSite=Lax). */
export function consentCookieString(choice: ConsentChoice, secure: boolean): string {
  return `${CONSENT_COOKIE}=${choice}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function readConsent(): ConsentChoice | null {
  if (typeof document === "undefined") return null;
  return parseConsent(document.cookie);
}

export function writeConsent(choice: ConsentChoice): void {
  if (typeof document === "undefined") return;
  document.cookie = consentCookieString(choice, location.protocol === "https:");
}

/** On Decline: expire GA's own cookies (_ga, _ga_<id>) for this host and its parent domains. */
export function clearGaCookies(): void {
  if (typeof document === "undefined") return;
  const names = document.cookie.split(";").map((c) => c.trim().split("=")[0]).filter((n) => n === "_ga" || n.startsWith("_ga_"));
  const parts = location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; Domain=.${parts.slice(i).join(".")}`);
  for (const n of names) for (const d of domains) document.cookie = `${n}=; Max-Age=0; Path=/${d}`;
}

/** URL without query string or hash, so tokens or ?t= values can never reach Google. */
export function cleanUrl(href: string): string {
  try {
    const u = new URL(href);
    return `${u.origin}${u.pathname}`;
  } catch {
    return "";
  }
}

const PII_KEY = /(^|_)(name|first|last|full|email|e_mail|mail|phone|mobile|tel|whatsapp_number|address|token|password|otp|dob|birth|ip)(_|$)/i;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE = /\+?\d[\d\s().-]{7,}\d/;
const URLISH = /^https?:\/\//i;

/** Drop keys that look like personal data, values that look like emails/phones, and query strings in URLs. */
export function sanitizeParams(params: Params | undefined): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!params) return out;
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || PII_KEY.test(key)) continue;
    if (typeof value === "string") {
      if (EMAIL.test(value) || PHONE.test(value)) continue;
      out[key] = (URLISH.test(value) ? cleanUrl(value) : value).slice(0, 100);
    } else if (typeof value === "number" || typeof value === "boolean") {
      out[key] = value;
    }
  }
  return out;
}

/** True when events may be sent right now. */
export function analyticsActive(): boolean {
  if (!analyticsConfig.gaId || typeof window === "undefined" || typeof window.gtag !== "function") return false;
  if (!isAnalyticsPath(window.location.pathname)) return false;
  return readConsent() === "granted";
}

/** Send a GA4 event. No-op when GA is off, on non-marketing paths, or without consent. */
export function track<E extends AnalyticsEvent>(event: E, params?: AnalyticsEvents[E]): void {
  if (!analyticsActive()) return;
  window.gtag!("event", event, { ...sanitizeParams(params as Params), page_location: cleanUrl(window.location.href) });
}

/** Manual page_view with a clean page_location (config uses send_page_view: false). */
export function trackPageView(): void {
  if (!analyticsActive()) return;
  const page_location = cleanUrl(window.location.href);
  window.gtag!("set", { page_location, page_referrer: cleanUrl(document.referrer) });
  window.gtag!("event", "page_view", { page_location, page_title: document.title });
}

/** Consent Mode v2 update: analytics only; ad storage always stays denied. */
export function applyConsent(choice: ConsentChoice): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", {
    analytics_storage: choice,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

/**
 * Inline bootstrap run before gtag.js loads: dataLayer, Consent Mode v2 defaults (all denied, or analytics
 * granted if the visitor already accepted), then config with automatic page views off.
 */
export function gtagBootstrap(gaId: string, debug: boolean): string {
  const config = {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ads_data_redaction: true,
    url_passthrough: false,
    ...(debug ? { debug_mode: true } : {}),
  };
  return [
    "window.dataLayer=window.dataLayer||[];",
    "function gtag(){dataLayer.push(arguments);}",
    "window.gtag=gtag;",
    `var c=/(?:^|;\\s*)${CONSENT_COOKIE}=granted(?:;|$)/.test(document.cookie);`,
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:c?'granted':'denied',wait_for_update:500});",
    "gtag('js',new Date());",
    `gtag('config',${JSON.stringify(gaId)},Object.assign(${JSON.stringify(config)},{page_location:location.origin+location.pathname}));`,
  ].join("");
}
