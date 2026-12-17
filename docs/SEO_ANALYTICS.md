# SEO and analytics: Google Search Console + Google Analytics 4

Both are off until their environment variables are set. Nothing else needs changing in code.

| Variable | Effect |
|---|---|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 Measurement ID (`G-XXXXXXXXXX`). Unset or invalid → no GA script, no cookie banner, no "Cookie settings" link, CSP unchanged. Invalid values log one warning at build/start. |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Content of the `google-site-verification` meta tag. Unset → no tag. Only needed for a URL-prefix property. |
| `NEXT_PUBLIC_GA_DEBUG` | `1` → GA `debug_mode`, so events appear in GA → Admin → DebugView. Use locally or on Preview only. |

They are `NEXT_PUBLIC_*`, so they are baked into the build: **redeploy** (or restart `npm run dev`) after changing them.

## Where tracking runs

- **Only** the marketing site: `src/app/[locale]/**` (`/`, `/gu`, `/hi`, `/designs`, `/pricing`, …).
- **Never**: `/admin/**`, `/f/<token>`, `/p/<token>`, `/print/**`, `/api/**`, `/pay/thanks`, `/demo/<key>`, `/w/<slug>`, `/preview/**`, `/media/**`, or wedding subdomains. Those use other root layouts, which do not render the GA component, and their CSP has no Google origins. Token URLs and guest data never reach Google.
- `page_location` is always `origin + pathname` (no query string, no hash). `page_referrer` is stripped the same way.

Code: `src/lib/analytics-config.ts` (env parsing, CSP origins, excluded paths), `src/lib/analytics.ts` (`track()`, consent cookie, bootstrap), `src/components/analytics/ga.tsx` (scripts, page views, click tracking), `src/components/analytics/consent-banner.tsx` (banner + footer "Cookie settings"), CSP in `next.config.ts`.

## Consent (Consent Mode v2)

- Defaults before `gtag('config')`: `ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage` all **denied**.
- The banner (en/gu/hi) offers **Accept analytics** / **Decline**. Accept → `analytics_storage: granted` (ad signals stay denied) and a `page_view` for the current page. Decline → stays denied and removes any `_ga` cookies.
- Choice is stored in the first-party cookie `wz_consent` (`granted` / `denied`, 1 year, `SameSite=Lax`, `Secure` on HTTPS). "Cookie settings" in the footer reopens the banner.
- No events at all are sent before consent: `track()` and page views are no-ops until `wz_consent=granted`.
- `allow_google_signals: false`, `allow_ad_personalization_signals: false`, `ads_data_redaction: true`. GA4 does not log or store IP addresses.

## Events

| Event | Params | Fired by |
|---|---|---|
| `page_view` | `page_location`, `page_title` | first load (after consent), Accept, every client-side route change (one per pathname) |
| `whatsapp_click` ★ | `location` (`hero`, `cta_band`, `service_page`, `contact_page`, `header`, `footer`, `page`) | any `wa.me` / `api.whatsapp.com` link |
| `contact_submit` ★ | `location` | reserved: the site has no public contact form today (customers get a private `/f/<token>` link, which is never tracked). Call `track("contact_submit", …)` on success if a public form is added |
| `cta_click` | `location`, `target` | header "Start your invitation", hero "See designs", contact fallback CTA |
| `pricing_view_plan` | `plan`, `location` | plan buttons on pricing cards |
| `design_view` | `design_key`, `source` (`designs_list` / `demo_link`) | a design card on `/designs` scrolled into view (once each), or a click on a `/demo/<key>` link |
| `language_switch` | `to` (`en` / `gu` / `hi`) | the language switcher |

★ = mark as **key events** in GA (Admin → Data display → Events → toggle "Mark as key event"). `contact_submit` appears there only after it fires once.

To add tracking to a server component, use data attributes (no client code needed): `data-track="cta_click" data-track-location="hero" data-track-target="designs"`, or `ButtonLink`'s `track` prop. From client code call `track(event, params)` from `@/lib/analytics`. Never pass names, phone numbers, emails or tokens; keys that look like personal data and values that look like emails/phone numbers are dropped, and URL values lose their query string.

## GA4 setup

1. analytics.google.com → Admin → **Create property** (time zone India, currency INR) → **Web** data stream for `https://<your-domain>` → copy the **Measurement ID** (`G-…`).
2. Vercel → Project → Settings → Environment Variables: `NEXT_PUBLIC_GA_MEASUREMENT_ID` for **Production and Preview**. Add it to `.env.local` for local testing. Redeploy.
3. In the web stream → **Enhanced measurement** → gear: turn **off** "Page changes based on browser history events" (the site sends its own clean page views; leaving it on double-counts and could include query strings). Turn off "Form interactions" too (no public forms).
4. Admin → Data collection and modification → **Data retention**: event data **14 months**. "Reset user data on new activity": your choice.
5. Admin → Data collection → **Google signals**: leave off (the code disables it too).
6. Mark `whatsapp_click` and `contact_submit` as **key events**.
7. Admin → Product links → **Search Console links** → link the Search Console property (after verification below).

Check it works: open the site, click **Accept analytics**, then GA → Reports → **Realtime** should show you within a minute. With `NEXT_PUBLIC_GA_DEBUG=1` (Preview), GA → Admin → **DebugView** lists each event with its params.

## Search Console

**Preferred: Domain property (DNS TXT).** Covers `www`, the apex and every wedding subdomain, and needs no code.
1. search.google.com/search-console → Add property → **Domain** → enter `your-domain.com`.
2. Copy the `google-site-verification=…` TXT record, add it at your DNS host (Vercel Domains or your registrar), wait for DNS, click **Verify**.

**Alternative: URL-prefix property (meta tag).** Use when you cannot edit DNS.
1. Add property → **URL prefix** → `https://your-domain.com/` → choose **HTML tag**.
2. Copy only the `content` value into `NEXT_PUBLIC_GSC_VERIFICATION`, redeploy, then click **Verify**. The tag is rendered on marketing pages only (the `app/[locale]` layout).

Then:
- **Sitemaps** → submit `https://<your-domain>/sitemap.xml`. It lists every marketing page in en/gu/hi with `hreflang` alternates and `x-default` (absolute URLs from `NEXT_PUBLIC_SITE_URL`, which must be the production URL).
- `robots.txt` allows the marketing site, refuses AI crawlers, and disallows `/admin /api /f/ /p/ /print/ /pay/ /w/ /demo/ /preview/ /media/`.
- Wedding sites (`/w/<slug>` and subdomains), previews (`/p`), forms (`/f`), print and payment pages all send `noindex`.

**Check indexing:** Search Console → **Pages** (indexed vs not, with reasons), **URL Inspection** for one URL (→ "Request indexing" after big changes), **Sitemaps** (status "Success", discovered URLs ≈ 14 pages × 3 languages = 42). Expect a few days to weeks for new pages. A quick check: search `site:your-domain.com`.

## Privacy policy

`src/content/legal.ts` → "Analytics and cookies" describes GA4 (marketing site only, with consent), what is collected, cookies (`_ga`, `_ga_<id>`, `wz_consent`), the 14-month retention and how to opt out. Keep it in sync if any of the above changes.

## Tests

- Unit: `tests/unit/analytics.test.ts` (env parsing, `track()`, PII stripping, consent cookie, robots, sitemap).
- E2E: `tests/e2e/analytics.spec.ts`. Needs a build with `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 NEXT_PUBLIC_GSC_VERIFICATION=test-token` (Google is stubbed; no real network). Run against a build without them with `E2E_ANALYTICS=off` to check that nothing is rendered.
