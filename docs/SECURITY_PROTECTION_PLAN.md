# Wediza anti-theft protection: audit and proposal

Status: **approved**. Steps 1–3 built on branch `security/protection` (local, not pushed, not deployed). Steps 4–5 pending.

## 1. Audit (Phase 1)

### Already solid
- Every admin API route and server action checks the session on the server; token flows are scoped to their token. No insecure direct object reference found (code review, not penetration test).
- Customer uploads: private bucket, magic-byte check, re-encoded (EXIF/GPS stripped), random filenames.
- Kankotri PDFs: private bucket, 300–600 s signed links.
- No production source maps. No design source files (PSD/AI) in the repo's public folder.
- Terms already contain a "Copyright and acceptable use" section that bans copying, scraping and AI training, with a contact route.
- Scraper guard on `/demo`, `/w`, `/p` (bad user agents, 60 requests/min/IP); AI crawlers blocked in robots.txt.

### Gaps
| # | Gap | Severity |
|---|---|---|
| G1 | All template art (83 MB), including about 11 MB of print-grade kankotri artwork, downloads from guessable `/templates/<design>/...` URLs. Confirmed: a 920 KB file returned 200 on production. | High (business) |
| G2 | Rate limits live in each server instance's memory, so they weaken as Vercel scales. | Medium |
| G3 | Blocked and throttled requests are not logged. No security events, no IP blocklist. | Medium |
| G4 | Unpublishing a wedding does not delete its public photos and music; old URLs keep working. | Medium (privacy) |
| G5 | `ContentGuard` blocks right-click, copy, selection, print and save across the whole marketing site and published weddings. It stops no scraper and hurts real users (copying an address or phone number, printing, accessibility). | Medium |
| G6 | Preview PDF download has no rate limit. | Low |
| G7 | Admin `role` is stored but never enforced. | Low (one admin today) |
| G8 | Footer has no copyright year. PDFs carry no ownership metadata. | Low |
| G9 | `andaaz/music.mp3` (13.6 MB) is served publicly: licence unverified. | Check |

Template layout and CSS ship to the browser (93 client files). This cannot be prevented for a page that renders in a browser.

## 2. Threat model (Phase 2)

| Attacker | Method | Defence | Realistic outcome |
|---|---|---|---|
| Casual copier | Right-click, drag, screenshot | Watermark, preview-only deterrents | Discouraged |
| Script / bulk downloader | curl, scripts walking `/templates` and `/demo` | Edge firewall, rate limits, blocklist, private print art | Slowed and detected |
| Headless browser scraper | Real browser, rotating IPs | Rate limits, behaviour scoring | Slowed only |
| Competitor recreating a design | By eye | Legal: terms, dated evidence | Not preventable |
| Link guesser | Other customers' tokens or files | 256-bit tokens, signed URLs, server checks | Blocked |

```
visitor -> Vercel Firewall (bots, volume) -> proxy.ts (blocklist, limits, scoring)
        -> app (auth, tokens) -> storage (private + signed URLs)
                     \-> security_events table -> Admin: Security Center
```

## 3. Assets and APIs (Phase 3)

| Asset | Today | Proposal |
|---|---|---|
| Print-grade kankotri art | Public | Move out of `public/`; serve through a route that requires an admin session or a signed print token. First confirm no public page uses the same files; where one does, ship a low-resolution copy for the web. |
| Website template art | Public | Stays public (sites need it). Serve display-size versions only; block hotlinking from other domains. |
| Customer uploads, PDFs | Private, signed | Keep. Reduce photo link life from 1 h to 15 min where pages allow. |
| Published photos, music | Public, permanent | Delete on unpublish (G4). Keep draft music private until publish. |
| Fonts | Open-source (appear to be OFL) | Keep public. |
| PDFs | No metadata | Add author/copyright metadata. No passwords, printing stays enabled. |

APIs: add limits to the PDF download; log every 401/403/429; require `owner` role for security actions.

## 4. Anti-scraping and deterrents (Phase 4)

**Scraping**
- Limits per route group: demos, weddings, previews, template art, APIs. Configurable.
- Score per IP: speed, number of distinct designs in a window, missing browser headers, art requests without page views. Over threshold: temporary block (default 1 h, then 24 h).
- Blocklist and counters in Postgres, cached about 60 s in each instance, so normal requests add no database call.
- Verified Google and Bing crawlers and WhatsApp/Facebook link previews are never blocked.
- Challenge: Vercel Firewall challenge mode, not a custom CAPTCHA.
- Static files do not pass through the app today. Limiting art downloads needs a Firewall rule or routing those paths through `proxy.ts`.

**Browser deterrents**
- Replace site-wide `ContentGuard` with one scoped to design artwork (demo, preview, gallery): no context menu or drag on artwork only. Remove keyboard-shortcut, print and copy blocking.

**Watermarks**
| Mode | Where | Watermark |
|---|---|---|
| Public showcase | `/demo` | Subtle "WEDIZA · SAMPLE" (exists) |
| Customer approval | `/p` before approval | "WEDIZA · PREVIEW · <preview ref> · <date>", no personal data |
| Admin preview | `/preview` | None |
| Published | `/w` | None |

Screenshots and screen recording cannot be blocked.

## 5. Security & Protection Center (Phase 5)

`/admin/security`
- **Overview:** suspicious requests, blocks, rate-limit hits, most-targeted designs and assets, top IPs.
- **Events:** search and filter by type, severity, IP, date; mark false positive.
- **Blocklist:** block with duration, unblock, allowlist.
- **Settings:** limits, block durations, watermark text/opacity/modes, on/off switch.
- Every admin action is written to the audit log.

Data: new tables `security_events`, `ip_blocks`; new columns on `studio_settings`. Events kept 90 days. Event fields: id, time, type, severity, request id, IP, session ref, endpoint, user agent, design key, reason, action. IPs are truncated in events as logs do today; the full IP is stored only for an active block.

## 6. Build order (after approval)

1. **Quick wins:** G4, G5, G6, G8, richer preview watermark.
2. **Asset lock-down:** G1.
3. **Detection:** events, blocklist, shared limits, scoring.
4. **Security Center.**
5. **Tests and final report.**

Testing runs locally and on a Vercel preview deployment, never as an attack on production. Note: a preview deployment uses whatever database its environment variables point to, so a separate staging database is needed to keep test data out of production.

## 7. Decisions needed
1. ContentGuard: narrow to artwork (recommended) or keep site-wide?
2. Vercel plan (Hobby or Pro)? It decides which Firewall rules are available. Is a custom domain with Cloudflare planned?
3. Separate staging Supabase project, or local testing only?
4. Do you hold a licence for the andaaz music?
5. All five build steps, or start with 1 and 2?

## 8. Progress

### Step 1: quick fixes (commit d32c22d)
Artwork-only copy guard, media removed on unpublish/archive, private music until publish, traceable preview watermark, PDF download limit, footer year, PDF ownership metadata, Andaaz music removed.

### Step 2: artwork lockdown
**What changed**
- 37 print-grade files moved from `public/templates/<design>/kankotri/` to `private-assets/kankotri/<design>/` (12 designs; the `minimal` design reuses `sage` art; the `mandapam` and `minimal` folders were empty).
- `next.config.ts` rewrites the old URLs `/templates/<design>/kankotri/<file>` to `/api/art/<design>/<file>`, so no template code changed. The route returns the file to a signed-in admin or to the PDF renderer (signed 10-minute token in header `x-wediza-print`); everyone else gets 404, identical to a missing file. Responses are `private, no-store`.
- `renderPdf` attaches the token only to requests for this site's artwork.
- The sample print page `/print/kankotri/demo` now needs an admin session or a signed token (it renders the same art). Local/e2e only: `KANKOTRI_DEMO_OPEN=1` opens it.
- The art route is included in the serverless bundle through `outputFileTracingIncludes`.

**Still public on purpose / not in scope**: website template art under `public/templates/*` (browsers need it), 8 public-domain deity illustrations and `ART-CREDITS.md` in `public/kankotri/`, `public/templates/vrindavan/kankotri-frame.jpg`.

**R2 groundwork (inactive until configured)**: per-bucket public address (`STORAGE_PUBLIC_URL_<BUCKET>`), matching CSP origins, `scripts/migrate-storage.mjs` (dry run by default, never deletes).

**Verification**
- 157 PDFs (every design in gu/hi/en as a traditional A5 card, plus A4, card, two-page and full formats for the 12 art designs) rendered before and after; `scripts/compare-pdfs.py`: 157 identical (page count and size, text, image count, pixels). Negative control (art withheld): 26–46% of pixels differ, so the check detects missing art.
- Not compared: `sage` and `peony` in the `full` format crash Chromium for lack of memory on the development machine, before and after the change.
- Access rules (production build): no credentials, bad token, traversal and missing files give 404; a renderer token returns byte-identical files; admin session works on the dev server; logout returns to 404; the sample print page shows "not found" without a token.
- 365 unit tests pass; type check, lint and production build pass.

**Rollback**: `git revert` the Step 2 commit. The files return to `public/`, the rewrite and route disappear, nothing else depends on them. No database change. Already-downloaded copies of art cannot be recalled.

**Remaining risks**: art that was public until now may already have been copied (the repository was public); browsers that cached files for up to a week keep them; PDF generation on Vercel and the real-project workflow still need the staging test.

### Step 3: detection, shared limits, block and allow lists (commit after df03671)

**Database (additive, `supabase/migrations/20261211000001_security_step3.sql`)**
New tables `security_settings`, `rate_counters`, `scrape_seen`, `ip_blocks`, `ip_allow`, `security_events`; functions `rate_hit`, `guard_hit`, `signal_once`, `block_ip`, `security_sweep`, `security_prune`. No existing table or function is changed. Every table has RLS on with no policies and no privileges for `anon` / `authenticated`; every function is revoked from them, so only the server's direct connection can touch any of it. Verified by tests (privilege checks for all roles, tables and functions).

**How a protected request is decided** (`src/lib/security/guard.ts`, called from `src/proxy.ts`)
1. Allow-listed address: always through.
2. Block-listed address: 403 on `/demo`, `/w`, `/p`, `/f`, `/api/art`, `/api/p`, `/api/f`. Never on marketing pages, `/admin`, the payment webhook or the cron.
3. On `/demo`, `/w`, `/p` and wedding subdomains one database call counts the request and scores the address (10-minute score): +40 over the per-minute limit (60), +60 more at 3x, +40 for more than 15 different designs/weddings/previews in a minute, +60 for more than 40 in ten minutes, +50 per request from a scripted or empty User-Agent, and weak hints (missing browser headers +10, unverified "Googlebot" +30) once per ten minutes only.
4. Score 60: 429. Score 100: the address is blocked for 60 minutes (all numbers editable in `security_settings`). Allow-listed addresses are never auto-blocked, also inside the database function.
5. IPv6 is counted and blocked per /64, not per address.
6. Verified crawlers: a "Googlebot" or "bingbot" User-Agent is trusted only after reverse-DNS verification. WhatsApp, Facebook, Twitter/X, Telegram, LinkedIn, Slack and Discord previews are never treated as scrapers (they still obey the rate limit).
7. Every refusal is a row in `security_events` (id, time, type, severity, request id, address, address hash, endpoint, user agent, design, reason, action, score, meta). Identical repeats from one address are written once per 30 s with a count of suppressed repeats; owner actions are never suppressed.

**Shared limits**: `rateLimit()` (login, forms, uploads, RSVP, unlock, preview PDF: 12 call sites) now counts in the database, keys hashed. If the database is slow or down, a circuit breaker switches to per-instance memory for 30 s; visitors are never blocked because the store is down. The artwork route, which the proxy never sees (file extension), counts refused requests itself: 15 in 10 minutes blocks the address.

**Owner-only administration** (`src/features/security/actions.ts`): block (minutes or until lifted), unblock, allow, remove allow, review an event as a false positive (optionally lifting the block and allow-listing the address), save settings. Each call checks `role = owner` on the server, validates input, refuses to block the caller's own address or an allow-listed one, and writes `security_events` (`admin_action`) plus the activity log. The UI for these is Step 4.

**Retention**: the daily cron calls `security_prune()` (events 90 days, counters 3 hours, released blocks 30 days).

**Verification**
- 455 unit tests pass in total (`npm test`); 90 of them cover step 3: 18 database tests on a real Postgres engine (counting, scoring windows, blocking, retention, access rights, rollback and re-apply), 22 guard and limiter tests (normal browsing, scripts, bursts, enumeration, verified and fake crawlers, previews, allow/block lists, outage, IPv6, artwork probing), 37 building-block tests (agent classification, IPv6 /64 keys, crawler DNS verification, hashing) and 13 owner-action tests (non-owners refused, nothing written).
- 17 end-to-end scraping scenarios (`tests/security/scenarios.mjs`) over HTTP against the production build, with a throwaway PostgreSQL 17.12 (`tests/security/pg-host.mjs`): normal visitor, curl/python/empty/AI clients, 70-request burst, sustained hammering, walking through all 37 designs, fake Googlebot, WhatsApp/Facebook/Twitter/Telegram previews, allow-listed and block-listed addresses, artwork probing, database outage. 17/17 pass.
- Cost: guard on vs off on `/demo/*`: no measurable difference (p50 29.0 vs 30.7 ms locally; production adds one database round trip per guarded page view).
- Not verified: behaviour with Supabase's pooler and region latency, real Googlebot DNS verification, Vercel header handling. All three need staging.

**Applying it to staging** (never to production before approval)
```
psql "$STAGING_DIRECT_URL" -f supabase/migrations/20261211000001_security_step3.sql
```
(or `npx supabase db push --db-url "$STAGING_DIRECT_URL"` against the staging project only). Then run `tests/security/scenarios.mjs` against the staging deployment (`BASE=https://<staging url>`; read results back in the Supabase SQL editor, or set `CONTROL` to a small helper). Deploying the code before the migration is safe: every store call fails fast and falls back to in-memory limits.

**Rollback**
- Code: `git revert` the Step 3 commit.
- Database: `supabase/rollback/20261211000001_security_step3.down.sql` (drops only the objects above). Before running it on a database with real data, keep the evidence: `pg_dump "$DIRECT_URL" --data-only --table=public.security_events --table=public.ip_blocks --table=public.ip_allow --table=public.security_settings > security-step3-backup.sql`. Take a Supabase backup before applying the migration anywhere that holds customer data.
- Emergency switches without a deploy: `SCRAPE_GUARD=off` (env) disables the guard; `update security_settings set guard_enabled = false` does the same.

**Limits and residual risks**
- Static files with a file extension (website template art, fonts) never reach the proxy, so the app cannot rate-limit them. A Vercel Firewall rate-limit rule on `/templates/*` would (Hobby: 1 rate-limit rule among 3 custom rules; not configured, your decision).
- A block or allow change reaches other server instances within 60 seconds (cached), and a counter window is fixed (a scraper can time requests around a window edge).
- Rotating addresses defeat per-address limits; the scoring and the design-count signals slow, not stop, a patient scraper.
- Events store the full address for 90 days (needed to block it); this departs from the truncated form the activity log uses. Say if you prefer truncation.
- Vercel Hobby is for non-commercial use under Vercel's terms.
