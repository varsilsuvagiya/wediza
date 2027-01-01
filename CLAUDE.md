@AGENTS.md

# Wediza — project context

Done-for-you Indian (mainly Gujarati) wedding invitation studio. The admin builds everything; customers never log in. They fill a token form, review a watermarked preview, approve, pay, and receive a wedding website plus a printable kankotri PDF.

- Production: https://wediza.vercel.app (Vercel, region bom1, deploys from `main`)
- Stack: Next.js 16 (App Router, Turbopack, `cacheComponents`, `partialPrefetching`), React 19, TypeScript, Tailwind 4, next-intl, zod, postgres.js, Supabase (Postgres + S3 storage), Razorpay, Gmail SMTP (nodemailer), playwright-core + @sparticuz/chromium for PDFs.
- Deeper docs: `docs/ARCHITECTURE.md` (design + DB schema), `docs/SETUP.md`, `docs/DEPLOYMENT.md`, `docs/logging.md`, `docs/TEMPLATE_INTEGRATION_PLAN.md`, `docs/SEO_ANALYTICS.md`.

## Commands

```bash
npm run dev          # dev server on port 3001 (keep it running; never kill it)
npm run typecheck    # next typegen && tsc --noEmit
npm run lint
npm test             # vitest unit tests (tests/unit)
npm run test:e2e     # playwright (tests/e2e)
npm run db:push      # apply supabase/migrations + seed
NEXT_DIST_DIR=.next-test npx next build   # test build: never touches the dev server's .next
```

Rules: never use port 3000 or the `.next` folder for checks. Test builds go to `.next-test` (serve on 3100 if needed). On Windows Git Bash, prefix commands that pass `/paths` in env vars with `MSYS_NO_PATHCONV=1`.

## Layout

```
src/
  proxy.ts               # (Next 16 "middleware") next-intl locales, wedding subdomain → /w/<slug>,
                         # request ids, scraper guard (403 + 60 req/min on /demo /w /p), admin cookie shortcut
  app/
    [locale]/            # marketing site: / designs invitations websites kankotri animated how-it-works
                         # pricing about contact faq privacy terms refund-policy (en default, /gu, /hi)
    (sites)/             # separate root layout for rendered sites:
      demo/[key]         #   public template demo (sample data)
      w/[slug]           #   published wedding site (+ OG image, password unlock, RSVP)
      p/[token]          #   customer preview: approve / request changes
      pay/thanks         #   Razorpay payment-link callback
    f/[token]            # customer details form (autosave draft, uploads, submit)
    print/               # pages rendered to PDF (kankotri, receipt), signed short-lived ?t=
    admin/login, admin/(dash)/**   # admin app; every page has a loading.tsx skeleton
    api/
      admin/kankotri/[id]          # POST: render kankotri PDF
      admin/payments/[id]/receipt  # GET: render receipt PDF
      p/[token]/pdf                # customer PDF download
      f/[token]/upload             # form photo upload
      webhooks/razorpay            # the ONLY place online payment status changes
      cron/daily                   # Vercel cron 03:30 UTC, Bearer CRON_SECRET
  features/<domain>/     # actions.ts (server actions, zod) · queries.ts (server-only reads) · public-actions.ts (token flows)
                         # auth customers dashboard inquiries kankotri logs ops payments previews projects settings site templates
  lib/                   # db/sql.ts (postgres.js), auth.ts (requireAdmin), admin-session.ts, tokens.ts, razorpay.ts,
                         # email.ts, pdf.ts, storage.ts (S3), ratelimit*.ts, log/, audit.ts, workflow.ts (status enum)
  templates/
    themes/              # 32 house designs (filmy, palace, rajwada, …); themes/index.ts lists them; themes/retired.ts keeps 5 retired ones (kesariya, gulbahar, shwet, noor, mahal) only so existing projects still render
    engine/              # resolve.ts + render.tsx: design config + wedding data → site
    sections/            # section variants shared by themes
    kankotri/            # print kankotri per theme + traditional/ Gujarati format
  components/            # marketing/ (header, footer, logo), admin/, ui/ (skeleton, nav-progress)
messages/                # next-intl strings (en, gu, hi)
supabase/migrations/     # SQL migrations (source of truth for schema), seed.sql
public/fonts/            # self-hosted woff2 (Gujarati/Devanagari included), public/templates/ art
```

## Core flow (a project = a `weddings` row)

1. Admin creates **customer** → **project** (`/admin/projects/new`).
2. Customer page → "Send details form" → one-time `/f/<token>` link (shown once, shared on WhatsApp). Status `new_inquiry → form_sent`.
3. Customer fills the form (autosave), submits → admin email `inquiry_form`.
4. Admin saves a **design** (required before previews) → creates a preview → `/p/<token>`. Customer approves (name + checkbox) or requests changes → admin email.
5. **Billing**: save quote → "Payment link" creates a Razorpay Payment Link (notify sms/email off; admin shares it). Webhook `payment.captured` marks it received, emails `payment_received`; `refund.processed` marks refunds. Refunds are issued in the Razorpay dashboard; the app only records them.
6. **Kankotri** tab → Generate PDF. **Website** tab → Publish → `/w/<slug>` (unlisted = noindex).

Statuses live in `src/lib/workflow.ts` (mirrors the `wedding_status` DB enum).

## Occasions (wedding, engagement, baby shower, …)

- Rows in `occasions`, managed at `/admin/occasions`; adding one needs no code. Types and helpers: `src/lib/occasions.ts`, reads: `src/features/occasions/queries.ts`.
- A project is a `weddings` row whatever its occasion (`weddings.occasion`). Person 1 is stored in `groom_name`, person 2 (optional) in `bride_name`; show names with `projectTitle()`.
- `templates.occasions` / `packages.occasions` say what is offered for which occasion. Slugs never change; occasions are archived, not deleted. `template_categories` is design style, not occasion.
- The customer form is built by `formForOccasion()`; the wedding keeps `defaultFormSchema` unchanged.
- Migration `20270101000001_occasions.sql` was applied to production on 2027-01-01. Without it (a fresh database) `occasionsReady()` is false and the app is wedding-only. All current designs are worded for weddings.

## Conventions and invariants

- Authorise in code: every admin page/action calls `requireAdmin()` (DB-checked session, cookie `wz_admin`, only the SHA-256 hash stored). The proxy redirect is just a shortcut.
- Token links (`/f`, `/p`, PDF): 32-byte random tokens, stored hashed, expiring, revocable, rate-limited. Raw token is returned once.
- Payment status never changes from the browser, only from the signed webhook (HMAC + event-id idempotency).
- Server actions are wrapped in `withLogging(...)`; use `audit()` for business events. Logs are visible in `/admin/logs` (crashes before the logger runs do NOT appear there; check Vercel logs).
- Email goes only to `ADMIN_NOTIFY_EMAIL` (no customer emails). Every send is recorded in `notifications`.
- Schema changes = new file in `supabase/migrations/`. Never edit applied migrations.
- PDFs: `src/lib/pdf.ts` uses playwright-core + @sparticuz/chromium on Vercel. Both are `serverExternalPackages` and must stay in `outputFileTracingIncludes` for the PDF routes in `next.config.ts` (route keys need escaped brackets `\\[id\\]`), or production fails with "Cannot find module …/browsers.json".
- Security headers + CSP in `next.config.ts`. CSP `img-src` allows only self + the Supabase storage origin. Google Analytics origins are added only on marketing paths and only when GA is configured.
- Analytics (`src/lib/analytics.ts`, `src/components/analytics/`): GA4 only in `app/[locale]` layout, Consent Mode v2 default denied, cookie `wz_consent`, manual page_view with no query string. Never add it to `(sites)`, admin, `/f`, `/p` or print; never send PII to `track()`.
- Brand: kumkum `oklch(0.45 0.15 25)`, kumkum-deep, gold, ivory, ink (CSS vars in `src/app/globals.css`); display font Cormorant Garamond, UI font Instrument Sans.
- Templates must look exactly like their source design; port natively into the engine and pixel-check.

## Protection layer (branch `security/protection`)

- `src/proxy.ts` calls `guard()` (`src/lib/security/guard.ts`): allow/block lists, shared rate counters, scoring, events. Details, scores and runbook: `docs/SECURITY_PROTECTION_PLAN.md`.
- `rateLimit()` counts in Postgres (`rate_hit`), keys hashed, with an in-memory fallback when the store is down. Security tables are server-only: RLS on, no policies, nothing for `anon`/`authenticated`.
- Print-grade Kankotri art is in `private-assets/kankotri/`, served by `/api/art` to an admin or the PDF renderer only (legacy `/templates/<design>/kankotri/<file>` URLs are rewritten to it). Never move it back to `public/`.
- Security actions (`src/features/security/actions.ts`) are owner-only via `ownerOrError()`.
- Tests: `npm test` (includes real-SQL tests on in-process Postgres). Scraper scenarios: `node tests/security/pg-host.mjs`, start the app against it, then `node tests/security/scenarios.mjs`. PDF before/after: `tests/pdf/`, `scripts/compare-pdfs.py`.
- Migration `20261211000001_security_step3.sql` is NOT applied to production yet; staging first. Never run `npm run db:push` against production without approval.

## Media on Cloudflare R2 (branch `security/protection`; see `docs/MEDIA_R2_ARCHITECTURE.md`)

- `STORAGE_LAYOUT=r2` switches to two PRIVATE R2 buckets (`wediza-private`, `wediza-published`); no public URLs exist in that mode (`publicUrl()` throws). Logical bucket names in the database never change (`src/lib/storage-layout.ts` maps them). Default layout is still Supabase.
- Published media is served only through the Worker (`workers/media`) or the `/media` fallback: both run `workers/media/src/core.ts`, which needs the wedding's manifest `state/<slug>.json`. Publish writes the manifest LAST, unpublish deletes it FIRST; a daily job reconciles.
- Customer photos and admin music/video upload direct to R2 (presigned PUT / multipart) with a signed claim; the server verifies size and real file type before keeping a file. Signed read links last 5 minutes and are refreshed in the browser (`SignedLinkRefresher`).
- Retention: originals are listed 12 months after the wedding date at `/admin/retention`; an admin deletes by typing the project code. Nothing is deleted on a timer.
- Storage tests run locally on s3rver and against real R2 staging with `npm run test:staging` (needs `.env.staging`; refuses buckets not named `-staging`/`-test`). Browser checks: `npm run test:browser`.
- Migrations `20261211000001_security_step3.sql` and `20261212000001_media_r2.sql` are NOT applied to production.

## Environment variables (names only)

`NEXT_PUBLIC_SITE_URL` `NEXT_PUBLIC_SUPABASE_URL` `SUPABASE_SERVICE_ROLE_KEY` `DATABASE_URL` `DIRECT_URL` `STORAGE_PUBLIC_URL` `TOKEN_SECRET` `RAZORPAY_KEY_ID` `RAZORPAY_KEY_SECRET` `RAZORPAY_WEBHOOK_SECRET` `GMAIL_USER` `GMAIL_APP_PASSWORD` `EMAIL_FROM_NAME` `ADMIN_NOTIFY_EMAIL` `NEXT_PUBLIC_WHATSAPP_NUMBER` `NEXT_PUBLIC_CONTACT_EMAIL` `BUSINESS_NAME` `BUSINESS_ADDRESS` `CRON_SECRET`.
Optional: `SECURITY_DB_POOL_MAX` (default 2), `SECURITY_DEBUG=1` (log every protection-store call and its time), `KANKOTRI_DEMO_OPEN=1` (local only), `NEXT_PUBLIC_ROOT_DOMAIN` (wedding subdomains), `BUSINESS_GSTIN`, `S3_ENDPOINT`, `SCRAPE_GUARD=off`, `PDF_RENDER_ORIGIN`, `CHROMIUM_EXECUTABLE_PATH` (local PDFs), `NEXT_DIST_DIR`,
`NEXT_PUBLIC_GA_MEASUREMENT_ID` (GA4, marketing site only, consent banner), `NEXT_PUBLIC_GSC_VERIFICATION` (Search Console meta tag), `NEXT_PUBLIC_GA_DEBUG=1` (GA DebugView). See `docs/SEO_ANALYTICS.md`.
Never print secret values; `.env` is local only, production values live in Vercel.

## Known gaps (from the 2026-12-10 production test)

- Razorpay rejects phone numbers like `9999999999`; the customer form accepts them, so link creation can fail (admin sees the error).
- `/w/<bad-slug>` shows Next's plain 404; `/f/<bad-token>` returns 200 (friendly page) instead of 404.
- No payment-failure page (Razorpay links only redirect on success).
- Proof approval ~5 s, kankotri PDF ~16 s.
