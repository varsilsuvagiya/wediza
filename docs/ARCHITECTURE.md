# Wediza — Architecture Proposal (v0.1, awaiting approval)

Premium done-for-you Indian wedding invitation studio. Admin builds everything; customers only submit info, review, approve, pay.

---

## 1. Requirements analysis — what actually matters

> **Data access:** the app connects to Postgres directly with `postgres.js` (`src/lib/db/sql.ts`) and to files over the S3 API (`src/lib/storage.ts`). Supabase is only the host; RLS policies remain as defence in depth but the app authorises in code (`requireAdmin()`, hashed tokens).

| Area | Core value | Complexity |
|---|---|---|
| Template engine + renderer | The product. Everything else feeds it. | High |
| Gujarati/Hindi PDF (Kankotri) | Key differentiator for Gujarati market | High (font shaping) |
| Inquiry forms (tokenized, no login) | Data intake | Medium |
| Preview / revision / approval | Customer touchpoint | Medium |
| Payments (Razorpay + webhooks) | Revenue | Medium |
| Admin project pipeline | Daily operations | Medium |
| Marketing site | Lead gen | Medium (design-heavy) |
| MP4 rendering | Nice-to-have deliverable | High, defer |

**Scope cuts recommended for v1:** MP4 pipeline (Phase 9b, after launch), custom subdomains (schema-ready, routing later), multi-admin roles beyond `owner`/`staff`.

## 2. Key technical risks & decisions

| # | Risk | Decision |
|---|---|---|
| R1 | Headless Chromium on Vercel (PDF) — 50MB function limit, cold starts, font availability | Use `puppeteer-core` + `@sparticuz/chromium` in a Node route handler (`maxDuration` 60s). Fonts loaded via `@font-face` from bundled woff2 files. Fallback: separate render worker (Railway/Fly, ~$5/mo) if Vercel limits bite. |
| R2 | Gujarati/Devanagari shaping (conjuncts, matras) | Chromium uses HarfBuzz → correct shaping. Avoid jsPDF/pdfkit/react-pdf (weak complex-script shaping). |
| R3 | "Combine elements from multiple templates" can explode into a page builder | Constrain: templates are **code-defined section variants** + JSON tokens. Admin mixes by picking `section → variant from template X`, `tokens from template Y`. No freeform drag-drop. |
| R4 | Template versions breaking published sites | Published sites pin `template_version_id`; customization snapshot frozen at publish. |
| R5 | Customer photos privacy | Private bucket, signed URLs; published-site images copied to a `public-wedding-assets` path only after approval. |
| R6 | Payment spoofing | Status only changes from verified webhook (`X-Razorpay-Signature` HMAC) + idempotency on `event_id`. |
| R7 | Token-link abuse (forms/previews) | 32-byte random tokens, stored **hashed** (SHA-256), expiry, revocable, rate-limited. |
| R8 | Many published sites = heavy DB load | ISR / `revalidateTag('wedding:<slug>')` on publish. Pages served from cache. |
| R9 | Supabase RLS complexity | Admin ops via server-only code using user session + RLS `is_admin()`; anonymous token flows via server code with service role, scoped by validated token. Service key never in client bundle (`server-only` import). |
| R10 | Rate limiting | In-process memory limiter (`src/lib/ratelimit-core.ts`); edge rate limiting (Cloudflare / Vercel Firewall) for multi-instance deployments. |

## 3. System architecture

```
                    ┌───────────────────────── Vercel (one Next.js app) ─────────────────────────┐
 Visitors ───────▶  │ (marketing)  /, /pricing, /designs …        static/ISR                     │
 Guests  ────────▶  │ (wedding)    /w/[slug]  /w/[slug]/rsvp      ISR, tag revalidation          │
 Customers ──────▶  │ (customer)   /f/[token] inquiry form        dynamic, no auth, token-gated  │
                    │              /p/[token] preview + feedback                                 │
 Admin ──────────▶  │ (admin)      /admin/**                      own sessions + proxy     │
                    │ api/         /api/webhooks/razorpay  /api/pdf/[id]  /api/og/[slug]         │
                    └───────┬───────────────┬──────────────┬───────────────┬─────────────────────┘
                            │               │              │               │
                   Supabase Postgres  Supabase Storage  Razorpay        Gmail SMTP (email)
                   (RLS, migrations)  (private+public)  (orders+webhook)
                                                                         Chromium (PDF render)
```

**Layering inside the app**

```
app/ (routes, thin)  →  features/<domain>/actions.ts (server actions, zod-validated)
                     →  features/<domain>/queries.ts (server-only reads)
                     →  lib/db (supabase clients: server, admin/service, browser)
templates/ (engine)  →  pure renderer: (TemplateVersion, WeddingData, Customization) → React tree
```

## 4. Folder structure

```
wediza/
├─ docs/                     ARCHITECTURE.md, SETUP.md, DEPLOYMENT.md, PHASES.md
├─ supabase/
│  ├─ migrations/            0001_init.sql, 0002_rls.sql, …
│  ├─ seed.sql
│  └─ config.toml
├─ public/fonts/             Noto Serif Gujarati, Mukta Vaani, Noto Serif Devanagari, Hind, display fonts (woff2)
├─ src/
│  ├─ app/
│  │  ├─ (marketing)/        page.tsx, about/, invitations/, websites/, animated/, kankotri/,
│  │  │                      designs/, how-it-works/, pricing/, contact/, faq/, privacy/, terms/
│  │  ├─ (wedding)/w/[slug]/ page.tsx, rsvp/, opengraph-image.tsx, unlock/ (password)
│  │  ├─ (customer)/f/[token]/   inquiry form
│  │  ├─ (customer)/p/[token]/   preview + feedback/approve
│  │  ├─ admin/
│  │  │  ├─ login/
│  │  │  └─ (dash)/          page.tsx(overview), projects/, customers/, inquiries/, templates/,
│  │  │                      packages/, payments/, deliveries/, calendar/, settings/
│  │  ├─ print/kankotri/[id]/    print-only HTML consumed by PDF renderer (signed token)
│  │  ├─ api/webhooks/razorpay/route.ts
│  │  ├─ api/pdf/[deliverableId]/route.ts
│  │  ├─ sitemap.ts, robots.ts
│  ├─ components/
│  │  ├─ ui/                 shadcn primitives
│  │  ├─ marketing/          marketing design system
│  │  └─ admin/              tables, status badges, drawers, timeline
│  ├─ features/              customers/, inquiries/, projects/, templates/, customization/,
│  │                         previews/, payments/, deliveries/, notifications/, audit/
│  │                         (each: actions.ts, queries.ts, schema.ts (zod), components/)
│  ├─ templates/             ★ template engine
│  │  ├─ engine/             types.ts, resolve.ts (merge), render.tsx, tokens.ts, motion.ts
│  │  ├─ sections/           hero/, countdown/, timeline/, venue/, gallery/, rsvp/, … (variants)
│  │  ├─ themes/             royal-indian/, gujarati-traditional/, floral/, minimal/, cinematic/
│  │  └─ kankotri/           print layouts (single, two-page, booklet) + i18n copy (gu/hi/en)
│  ├─ lib/                   db/, auth/, tokens.ts, ratelimit.ts, razorpay.ts, email/, storage.ts,
│  │                         qr.ts, slug.ts, env.ts (zod-validated env), audit.ts
│  └─ middleware.ts          admin guard, wedding subdomain rewrite (later)
├─ tests/                    unit (vitest), e2e (playwright)
└─ .env.example
```

## 5. Database schema

Postgres via Supabase. All tables: `id uuid pk default gen_random_uuid()`, `created_at`, `updated_at` (trigger). Soft delete (`deleted_at`) on customers, weddings, templates, packages.

Simplification vs. the requested list: `users` = `admin_users` (own credentials); `inquiry_responses` merged into `inquiry_submissions.data jsonb` (form is configurable, so answers are JSON validated against the form schema); `approvals` merged into `design_revisions` (approval = state on a revision); `deployments` merged into `weddings` publish fields + `audit_logs`. Fewer tables, same capability.

### Identity
- **admin_users** — `user_id uuid unique`, `email unique`, `password_hash` (scrypt), `role enum(owner, staff)`, `display_name`, `active`.
- **admin_sessions** — `user_id fk admin_users`, `token_hash` (SHA-256 of the httpOnly cookie token), `expires_at` (7 days), ip, user agent.

### CRM & intake
- **customers** — `full_name`, `phone` (E.164), `email`, `whatsapp`, `city`, `source`, `notes`, `deleted_at`. Index `phone`, `email`.
- **inquiry_form_templates** — reusable form definitions: `name`, `schema jsonb` (sections → fields: key, type, label{en,gu,hi}, required, options, file rules), `version`.
- **inquiry_forms** — a form sent to one customer: `customer_id fk`, `project_id fk null`, `form_template_id fk`, `schema_snapshot jsonb`, `token_hash unique`, `status enum(sent, opened, draft, submitted, locked)`, `expires_at`, `opened_at`, `submitted_at`.
- **inquiry_submissions** — `inquiry_form_id fk unique`, `data jsonb`, `is_draft`, `submitted_ip`, `updated_at`.
- **uploads** (= wedding_photos generalized) — `wedding_id fk null`, `inquiry_form_id fk null`, `kind enum(couple, family, reference, event, gallery, music, custom)`, `bucket`, `path`, `mime`, `bytes`, `width`, `height`, `caption`, `sort_order`, `is_public`.

### Projects & weddings
- **packages** — `name`, `slug unique`, `price_paise int`, `deliverables text[]` (website|pdf|animation|video|qr), `revisions_included`, `hosting_days`, `features jsonb`, `active`, `sort_order`.
- **weddings** (= project) — `customer_id fk`, `package_id fk`, `code unique` (WD-2027-014), `status enum(…16 statuses…)`, `bride_name`, `groom_name`, `wedding_date`, `city`, `languages text[]`, `primary_language`, `content jsonb` (normalized wedding data: families, story, messages), `delivery_deadline`, `internal_notes`, `slug unique null`, `visibility enum(public, unlisted, password)`, `password_hash`, `published_at`, `published_snapshot jsonb`, `expires_at`, `deleted_at`. Indexes: `status`, `wedding_date`, `expires_at`.
- **wedding_status_history** — `wedding_id fk`, `from_status`, `to_status`, `changed_by`, `note`, `created_at`. (Satisfies "timestamps for each transition".)
- **wedding_events** — `wedding_id fk`, `kind enum(haldi, mehndi, garba, sangeet, ceremony, reception, custom)`, `name jsonb{en,gu,hi}`, `starts_at timestamptz`, `ends_at`, `venue_name`, `address`, `maps_url`, `lat`, `lng`, `description jsonb`, `dress_code`, `image_upload_id fk`, `sort_order`.
- **rsvps** — `wedding_id fk`, `event_ids uuid[]`, `guest_name`, `phone`, `guests_count`, `attending`, `message`, `ip_hash`.

### Templates
- **template_categories** — `name`, `slug unique`.
- **templates** — `key unique` (e.g. `royal-indian`), `name`, `category_id fk`, `preview_upload_id`, `status enum(draft, active, archived)`, `deleted_at`.
- **template_versions** — `template_id fk`, `version int`, `config jsonb` (tokens, typography, palette, sections[] w/ variant + defaults, motion preset, responsive), `changelog`, `published bool`. Unique `(template_id, version)`.
- **customization_configs** — `wedding_id fk`, `revision int`, `base_template_version_id fk`, `overrides jsonb` (see §6), `created_by`. Unique `(wedding_id, revision)`.

### Review & approval
- **design_revisions** — `wedding_id fk`, `number int`, `customization_config_id fk`, `preview_token_hash unique`, `sent_at`, `expires_at`, `status enum(draft, sent, changes_requested, approved, superseded)`, `approved_at`, `approved_by_name`, `approved_ip`.
- **customer_feedback** — `design_revision_id fk`, `section_key null`, `message`, `attachments uuid[]`, `created_at`, `resolved_at`.

### Money
- **orders** — `wedding_id fk unique`, `package_id fk`, `subtotal_paise`, `discount_paise`, `extras jsonb`, `total_paise`, `advance_paise`, `status enum(quoted, advance_due, advance_paid, balance_due, paid, refunded, cancelled)`, `quote_sent_at`.
- **payments** — `order_id fk`, `purpose enum(advance, balance, custom)`, `amount_paise`, `razorpay_order_id unique`, `razorpay_payment_id unique null`, `status enum(created, authorized, captured, failed, refunded)`, `method`, `receipt_no unique`, `paid_at`, `refunded_paise`.
- **payment_webhook_events** — `event_id unique`, `event_type`, `payload jsonb`, `signature_valid`, `processed_at`, `error`.

### Delivery & ops
- **deliverables** — `wedding_id fk`, `kind enum(website, pdf, video, qr, animation)`, `status enum(pending, generating, ready, delivered, failed)`, `upload_id fk null`, `url`, `meta jsonb` (pdf format, language), `delivered_at`.
- **domains** — `wedding_id fk`, `hostname unique`, `type enum(subdomain, custom)`, `verified_at`. (Schema now, routing later.)
- **notifications** — `channel enum(email, in_app)`, `recipient`, `template`, `payload jsonb`, `status`, `sent_at`, `error`.
- **audit_logs** — `actor_id null`, `actor_type enum(admin, customer_token, system, webhook)`, `action`, `entity`, `entity_id`, `diff jsonb`, `ip`, `created_at`. Append-only.

### Relationships (summary)
`customer 1─N weddings 1─1 order 1─N payments`; `wedding 1─N wedding_events / uploads / rsvps / deliverables / status_history / customization_configs / design_revisions`; `design_revision 1─N customer_feedback`, `design_revision N─1 customization_config N─1 template_version N─1 template N─1 category`; `customer 1─N inquiry_forms 1─1 inquiry_submission`; `inquiry_form N─1 wedding` (set on convert).

### RLS
- `is_admin()` SQL function (`exists admin_users where user_id = auth.uid() and active`).
- Every table: RLS enabled; policy `admin all` via `is_admin()`. **No anon policies** — token flows (form, preview, RSVP) go through server code that validates the token and uses the service client scoped to that one record.
- Public wedding pages read from `published_snapshot` via server (service client, cached), never exposing raw tables to anon.
- Storage: `customer-private` (private, signed URLs 10 min), `wedding-public` (public read, admin write), `deliverables` (private, signed download).

## 6. Template engine design

```ts
// code-defined (src/templates/sections/*): React components per variant
type SectionKey = 'hero'|'welcome'|'couple'|'story'|'countdown'|'timeline'|'venue'
                 |'gallery'|'family'|'invitation'|'rsvp'|'contact'|'footer';

// stored in template_versions.config
interface TemplateConfig {
  tokens: { palette: Palette; typography: { display, body, script, gu, hi }; radius; texture?: string };
  background: { kind: 'color'|'texture'|'image'|'pattern'; value: string };
  motion: { preset: 'none'|'gentle'|'royal'|'cinematic'|'petals'; intro?: 'envelope'|'doors'|'curtain'|'title' };
  sections: Array<{ key: SectionKey; variant: string; enabled: boolean; props?: Record<string, unknown> }>;
}

// customization_configs.overrides — the "mix" layer
interface Overrides {
  tokensFrom?: TemplateVersionRef;       // typography/palette from template B
  backgroundFrom?: TemplateVersionRef;   // background from template C
  motionFrom?: TemplateVersionRef;       // animation from template E
  tokens?: DeepPartial<Tokens>;          // manual tweaks
  sections?: Array<{ key; variant; fromTemplate?: string; enabled; props? }>; // order + per-section source
}

resolve(base, overrides, loadVersion) → ResolvedConfig   // pure, unit-tested
render(ResolvedConfig, WeddingData, locale) → <WeddingSite/>
```

- Section variants are styled by **CSS variables** from tokens, so a hero from template A renders correctly with template B typography.
- Five themes = five sets of section variants + tokens + motion presets (genuinely different layouts, not recolors).
- Admin customization UI = form controls over `Overrides` + live preview iframe (`/admin/projects/[id]/preview?rev=draft`).
- Publish = freeze `{resolvedConfig, weddingData}` into `weddings.published_snapshot` → `revalidateTag`.

## 7. Multi-tenant publishing

- One app, route `/w/[slug]`. Server component reads `published_snapshot` by slug (cached with tag `wedding:<slug>`), renders via engine. No per-customer deployments.
- Unpublished/expired → branded "invitation unavailable" page (410) and `noindex`.
- `unlisted` → `noindex`, excluded from sitemap. `password` → `/w/[slug]/unlock` sets signed HttpOnly cookie (HMAC of slug + password_hash version).
- OG image: `opengraph-image.tsx` per wedding (names, date, theme colors).
- Subdomains later: wildcard `*.brand.com` on Vercel; `middleware.ts` rewrites `rahul-priya.brand.com/*` → `/w/rahul-priya/*` by lookup in `domains`. Custom domains via Vercel Domains API.
- Expiry: daily Vercel Cron → mark expired, email admin 14/3 days before.

## 8. Gujarati/Hindi PDF rendering

1. Kankotri layouts are React components under `src/templates/kankotri/` using print CSS (`@page { size: A4; margin: … }`, mm units, `break-before: page`, custom sizes via `@page size: 148mm 210mm`).
2. Fonts bundled as woff2 in `/public/fonts` — Noto Serif Gujarati / Mukta Vaani / Hind Vadodara (Gujarati), Noto Serif Devanagari / Tiro Devanagari (Hindi/Sanskrit shlokas), display Latin fonts. Declared with `@font-face`; `lang="gu"` / `lang="hi"` on blocks so shaping and line-breaking are correct.
3. Route `/print/kankotri/[id]?t=<signed short-lived token>` renders the print HTML server-side.
4. `/api/pdf/[deliverableId]` launches headless Chromium, `page.goto(printUrl)`, waits `document.fonts.ready` + images loaded, then `page.pdf({ format | width/height, printBackground: true, preferCSSPageSize: true })`. Output is **vector text with embedded subset fonts** — not a screenshot.
5. Images: originals (≥300dpi equivalent) from Storage; QR as inline SVG (vector).
6. PDF saved to `deliverables` bucket; deliverable row updated. Preview = same print route shown in an iframe.
7. Verification: unit snapshot + manual check of conjuncts (ક્ષ, જ્ઞ, શ્રી, ત્ર) and Devanagari matras in test fixture.

## 9. Animated invitations & MP4

- **Web animated invite**: same engine, `motion.intro` (envelope / palace doors / curtain / title reveal) + section motion via Framer Motion, `prefers-reduced-motion` respected, music only after user tap.
- **MP4 (deferred, Phase 9b)**: Remotion (React → video) on Remotion Lambda or a small worker. Reuses theme tokens. Licensing: Remotion is free for companies ≤3 people; otherwise company license. Alternative: Chromium frame capture + ffmpeg on a worker.

## 10. Integrations & costs (approximate, INR/USD, verify before launch)

| Service | Use | Start cost |
|---|---|---|
| Vercel | Hosting | Hobby free is **non-commercial** → Pro $20/mo required for a business |
| Supabase | DB/Auth/Storage | Free tier for dev; Pro $25/mo for prod (backups, no pausing) |
| Razorpay | Payments | No setup fee; ~2% per transaction (+GST) |
| Gmail SMTP | Email | Free, about 500/day |
| Domain | brand domain | ~₹800–1,500/yr |
| Fonts | Noto/Google fonts | Free (OFL) |
| Remotion (later) | MP4 | Free ≤3-person company; Lambda usage pennies/video |
| PDF worker fallback | If Vercel Chromium limits hit | ~$5/mo (Railway/Fly) |

**Total at launch ≈ $45–50/mo + transaction fees.**

## 11. Security summary

Own admin auth (email + scrypt password in `admin_users`, random session token in an httpOnly cookie, SHA-256 hash in `admin_sessions`; legacy Supabase bcrypt hashes verified once via pgcrypto and upgraded) · middleware + server-side `requireAdmin()` on every admin action · RLS on all tables · zod on every action/route · hashed random tokens w/ expiry for form/preview links · in-memory rate limits on public endpoints (form save, upload, RSVP, feedback, unlock, login) · file validation by magic bytes + size (images ≤10MB, jpg/png/webp/heic) and re-encoding via `sharp` · Razorpay HMAC webhook verification + idempotency · `server-only` guard for service key, zod-validated env · React escaping, no `dangerouslySetInnerHTML` for user content, sanitized rich text · strict CSP headers · append-only audit log · Server Actions have built-in origin check (CSRF).

## 12. Phases (delivery plan)

| Phase | Deliverable | Exit criteria |
|---|---|---|
| 0 | Repo init: Next.js 15/16 + TS + Tailwind v4 + shadcn + ESLint + Vitest + Playwright, git | `typecheck`, `lint`, `test` green |
| 1 | Docs, env schema, Supabase migrations + RLS + seed, design tokens | `supabase db reset` works locally |
| 2 | Marketing site (13 pages), design system, sample invitation showcases | Lighthouse ≥90 mobile |
| 3 | Admin auth, layout, overview dashboard with real queries | Non-admin blocked (tested) |
| 4 | Customers + configurable inquiry forms + token form + uploads + admin notify email | E2E: send form → submit → admin sees |
| 5 | Projects/weddings, statuses + history, events, calendar, pipeline board | Status transitions logged |
| 6 | Template engine (resolve + render) + 5 themes + template admin | Unit tests for `resolve`; 5 themes render sample data |
| 7 | Wedding site generator: `/w/[slug]`, publish, ISR, password/unlisted, RSVP, QR, OG, share | Publish → live → revalidate works |
| 8 | Kankotri PDF (gu/hi/en, 3 formats) | Correct Gujarati shaping verified in output PDF |
| 9 | Animated intros & motion presets (MP4 deferred to 9b) | Reduced-motion respected |
| 10 | Preview links, feedback, revisions, approval | Approval timestamp/IP recorded |
| 11 | Packages, quotes, Razorpay orders + webhook, receipts, deliverables | Test-mode payment end-to-end via webhook |
| 12 | Expiry cron, alerts, domains schema, deployment docs | Cron tested |
| 13 | Security review, perf, a11y, prod deploy | Checklist complete |

Each phase ends with: changed-files list, typecheck, lint, tests, docs update, explicit list of incomplete items.

## 12b. Market reference: invifest.com (studied 2026-11-30)

Used as a **business/feature benchmark only**. Wediza will not copy its copy text, template names, artwork, branding or layouts. All designs and text are original.

**Patterns adopted (product & flow):**
- Marketing nav organized by **tradition** (Hindu, Gujarati, Jain, Muslim, Sikh, Christian, South Indian) + occasions (engagement, baby shower, birthday, griha pravesh), in addition to style categories.
- **Per-design pricing** shown on each template card (benchmark ₹2,499–₹15,999), plus "custom design — quoted" tier. Our `packages` table + per-template `base_price_paise` column support both.
- **Live phone-frame demo** on every template detail page (`/designs/[key]`), rendered with sample data by the same engine.
- **Clear inclusions list**: every venue on a map, RSVP, one song, countdown, gallery, first draft in ≤3 days, 2 revision rounds within 7 days, WhatsApp support.
- **Add-ons catalog** (new `addons` table): PDF Kankotri, extra side/family invite, separate event link, guest-personalized links, 4K video, save-the-date, social images, extra revisions.
- **Guest-personalized links** (benchmark "Aangan"): each guest gets `/w/[slug]?g=<token>` showing only their functions + RSVP tracking + WhatsApp send. New table `guests` (`wedding_id`, `name`, `phone`, `event_ids`, `token_hash`, `rsvp_status`). Scheduled as Phase 7b.
- **Order entry points**: WhatsApp CTA with pre-filled message + "Reserve design" button → creates inquiry and sends tokenized form (our form flow, more structured than their chat-only intake).
- **Monthly slot capacity** shown honestly (admin setting `monthly_slots`), not fake scarcity.
- **Refund policy page** added to public pages.
- **SEO content hub** (`/guides/[slug]`): ceremony and wording guides in en/gu/hi. Phase 13+ (content, not code).

**Deliberate differences (Wediza's edge):** structured secure intake form instead of chat; native Gujarati/Hindi invitations + true print Kankotri PDF; Gujarati-first positioning; design-mixing by the studio; formal preview/approval trail.

**Open business question:** benchmark sells "link for life". Our schema supports `expires_at`; owner decides per package (hosting_days = null → lifetime).

## 13. Owner decisions (approved 2026-11-30)

1. **Brand:** Wediza.
2. **Admin:** single owner account only. `admin_users.role` kept as `owner` for future flexibility; no staff UI.
3. **Database:** hosted Supabase project (no Docker). Migrations in `supabase/migrations/` applied via `supabase db push` (CLI linked to remote) or SQL editor.
4. **MP4:** deferred to post-launch (Phase 9b).
5. **Languages:** marketing site and customer forms/previews in English, Gujarati, Hindi via `next-intl`, routes `/[locale]/…` (`en` default, `gu`, `hi`). Admin dashboard English only.
