# Media on Cloudflare R2: architecture and migration plan

Status: **approved and implemented on branch `security/protection`, not deployed**. The code, tests and runbooks below exist; nothing has been applied to production, no Cloudflare resource has been created, and no Supabase Storage object has been touched or deleted. Supabase stays the database; it stops being the media store at cutover. Section 10 records what was built and how it differs from the first proposal.

## 1. What exists today (read-only inspection, 2026-12-11)

**Production storage inventory** (S3 listing, counts and sizes only; no contents or names read)

| Bucket (Supabase) | Objects | Size | What |
|---|---|---|---|
| customer-private | 1 | 0.00 MB | one test photo (`TEST-PROD-`) |
| wedding-public | 0 | 0 | empty |
| deliverables | 1 | 1.09 MB | one Kankotri PDF (`TEST-PROD-`) |
| studio-assets | 0 | 0 | unused |
| **Total** | **2** | **1.09 MB** | both are my test data |

Database: 3 weddings (1 published), 2 rows in `uploads` (1 photo, 1 PDF), 3 `deliverables` (pdf, qr, website). So **there is no real customer media to migrate**. The migration is a configuration change plus a clean start, not a data move.

**Where the code touches storage** (all through `src/lib/storage.ts`, which already speaks the generic S3 API, so R2 is reachable by configuration):
- Customer photo upload `api/f/[token]/upload` (browser → Next.js → storage, re-encoded with sharp, EXIF stripped).
- Admin music upload `api/admin/projects/[id]/music`.
- Kankotri PDF generation `api/admin/kankotri/[id]` (stored), downloads via `api/admin/deliverables/[id]/download` and `api/p/[token]/pdf` (short signed links).
- Photo display: admin pages, customer form, preview pages (`/p`) use signed URLs of 15–60 minutes; published sites use permanent public URLs (`features/site/publish.ts` copies chosen photos to the public bucket).
- No video upload exists yet (only the Andaaz demo's static `door.mp4`).

**Two findings that matter**
1. **Customer photo uploads over 4.5 MB fail on production today.** The form allows 10 MB, but Vercel rejects request bodies over 4.5 MB before the app sees them (`FUNCTION_PAYLOAD_TOO_LARGE`, reproduced on the live site with a fake token and a 5.5 MB body; a 1 MB body reached the app). Phone photos are typically 3–8 MB. Direct-to-R2 upload (section 5) removes the limit; a quick client-side resize would fix it sooner.
2. The existing "public bucket" model cannot revoke access instantly (section 4).

## 2. Target architecture

```
                          ┌──────────────── Cloudflare ────────────────┐
 Guest browser ──────────▶│ Worker "wediza-media"  (binding: PUBLISHED) │
   /w/<slug>/<assetId>    │   1. read state/<slug>.json  (strongly      │
                          │      consistent)                            │
                          │   2. asset listed? else 404                 │
                          │   3. stream object (Range, ETag/304)       │
                          │                       ▼                     │
                          │   R2 bucket  wediza-published  (private)    │
                          │     state/<slug>.json   published/<wedding>/│
                          │                                             │
 Browser (upload) ───────▶│   R2 bucket  wediza-private    (private)    │
   presigned PUT/parts    │     staging/  originals/  deliverables/     │
                          └──────────────────▲──────────────────────────┘
                                             │ server credentials only (S3 API)
 Admin / customer ──▶ Next.js on Vercel ─────┘        Supabase Postgres:
   (auth, uploads,      writes manifests, validates     wedding records, asset
    PDFs, publishing)   and processes uploads           metadata, publication state
```

- **Two private buckets, no public access, no `r2.dev`, no custom domain.** `wediza-published` holds only what a published site shows (display-size derivatives and manifests); the Worker is bound to it alone, so a Worker bug cannot expose originals or PDFs. `wediza-private` holds originals, staging uploads and deliverables; only the Next.js server (and the PDF renderer) can reach it.
- **Credentials:** R2 S3 keys live only in server environment variables (Vercel), never in the browser or the Worker. The Worker uses a binding, not keys.
- **Object keys are unguessable:** `originals/<weddingId>/<assetId>.<ext>` with random UUIDs, never customer filenames.
- **Existing logical bucket names are kept** (`customer-private`, `deliverables`, `wedding-public`): `src/lib/storage.ts` maps each logical name to a physical bucket and prefix, so the 2 rows in `uploads` and all call sites keep working unchanged.

### Worker or Next.js gateway? (evaluated)

| Option | Verdict |
|---|---|
| **A. Next.js route only** (`/media/w/<slug>/<asset>` on Vercel) | Works and is simple, but every guest photo streams through Vercel. 25 photos × 300 guests × 0.4 MB is about 3 GB per wedding, so a Hobby-sized bandwidth allowance disappears after a few dozen weddings. Kept as a **fallback**. |
| **B. Cloudflare Worker with an R2 binding** (recommended) | Media never touches Vercel. R2 egress is free. The Worker authorises each request against state in R2. Integrates cleanly: one small TypeScript file, no extra database. |
| C. Public R2 bucket on a custom domain | Rejected: needs your DNS on Cloudflare (you asked to postpone) and cannot revoke instantly. |
| D. Presigned GET URLs for published media | Rejected: a presigned URL keeps working until it expires, after unpublish. |

The Worker is served from a `*.workers.dev` address (free, no DNS change). Cloudflare's documentation states that Cache API operations work on custom domains and does not state that they work on `workers.dev`, so **the design does not depend on edge caching**; browser caching and conditional requests do the work. A custom domain (`media.<your domain>`) is a later, optional upgrade.

## 3. Published media delivery

`GET https://<worker>/w/<slug>/<assetId>` for every request:
1. Read `state/<slug>.json` from `wediza-published` (R2 is strongly consistent for read-after-write and listing, per Cloudflare's documentation). Missing means the wedding is not published: **404**.
2. The manifest lists the assets allowed for this wedding (`assets[assetId] = { key, type, size, etag }`). Asset not in the list, or listed under another wedding: **404**, identical to "does not exist" (no information leak, which also covers cross-wedding access).
3. Fetch the object with the binding (Range supported for video and audio seeking; conditional requests answer 304).
4. Respond with `Content-Type` from the manifest, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: cross-origin`, `Cache-Control: public, max-age=60, must-revalidate`, `ETag`. Only GET and HEAD. The R2 object URL is never revealed.

The page no longer contains permanent file URLs: the published snapshot stores asset ids; `MEDIA_BASE_URL` (the Worker) is applied at render time, so the address can change later without touching stored data. CSP `img-src` / `media-src` gain the Worker's origin.

**Revocation of already-delivered copies is impossible.** After unpublishing, new requests fail at once, but a browser that already holds an image keeps it for at most `max-age` (60 s by default, configurable); a person who downloaded a photo keeps it.

## 4. Publish, unpublish, republish (order matters)

**Publish**
1. Build display derivatives from the private originals with sharp (long edge 1600 px JPEG, plus a 640 px thumbnail for galleries) and write them to `published/<weddingId>/<assetId>-<epoch>.jpg`. The epoch is in the key, so a republish can never be served from a stale cache.
2. Music and video (already validated) are copied unchanged.
3. Write `state/<slug>.json` **last**. This is the switch that makes the site's media reachable.
4. Update the wedding row (`published_at`, `slug`, `media_epoch + 1`) and refresh the page cache.

**Unpublish**
1. **Delete `state/<slug>.json` first.** Public access ends at that moment (no cache to purge: the Worker checks it on every request).
2. Update the wedding row (clear snapshot and `published_at`, `media_epoch + 1`).
3. Delete `published/<weddingId>/*`. If this step fails, nothing is exposed (the manifest is gone) and the daily cron retries it.
4. Private originals, PDFs and metadata are kept.

**Slug change** deletes the old slug's manifest. **Archive** unpublishes. **Republish** repeats Publish and works because the manifest is rewritten with the new epoch.

**Tokens:** published media uses none. Preview links (`/p/...`) already stop when revoked or expired. Customer-private media for admin and preview pages keeps short presigned GET links (5–10 minutes instead of today's 15–60); an issued presigned link cannot be recalled, only outlived. A strict alternative, proxying those through Next.js, costs Vercel bandwidth and is available on request.

## 5. Uploads, replacement, lifecycle

- **Customer photos (images up to 20 MB):** `POST /api/f/<token>/upload/init` checks the token, rate limit, field, count, declared type and size, and returns a presigned PUT for `staging/<uuid>`. The browser uploads straight to R2 (CORS on the bucket for the site origin only). `POST .../complete` makes the server read the object back, **sniff the real file type from its bytes**, reject anything else (deleting it), re-encode with sharp (EXIF and GPS stripped, as today), write `originals/<wedding>/<asset>.jpg`, delete the staging object and insert the `uploads` row. File type, MIME and size are validated on the server after the upload, because a presigned PUT cannot enforce them.
- **Admin uploads (music, video, replacements):** same init / complete flow. **Large files use multipart upload** (8–16 MB parts, each part presigned); completion verifies size and type. Videos: MP4 (H.264), default maximum 100 MB, admin-only in the first version; no transcoding (Cloudflare Stream is a paid product and is not proposed).
- **Generated Kankotri PDFs:** written by the server straight to `wediza-private` (about 1 MB each), downloaded through short presigned links as now.
- **Replacement:** a new asset id is created, the wedding is pointed at it, the old asset gets `deleted_at`; a republish updates published media. **Deletion** is soft first (30 days), then the daily cron removes the objects.
- **Cleanup:** an R2 lifecycle rule deletes `staging/` after one day and aborts unfinished multipart uploads; the cron also removes `published/` leftovers of unpublished weddings and orphaned rows.
- **Retention of private originals:** not defined in the project today. Proposal: keep while the project is active and for 12 months after the wedding date, then list for deletion with admin approval; erase earlier on a customer's request. **Needs your decision.**

**Database changes (additive, rollback = drop the columns):** `uploads` gains `status` (pending / ready / rejected), `sha256`, `deleted_at`, `replaced_by`; `weddings` gains `media_epoch`. No data is rewritten.

## 6. Cost and performance

Rates from Cloudflare's current pricing pages (fetched 2026-12-11): R2 standard storage $0.015 per GB-month for existing subscriptions until 2027-03-15, then $0.0185; Class A $4.50 per million, Class B $0.36 per million; **egress free**; free tier 10 GB-month, 1 M Class A, 10 M Class B per month. Workers Free: 100,000 requests per day, 10 ms CPU per request; Workers Paid: from $5 per month, 10 M requests included, then $0.30 per million.

Illustrative load (**my assumptions, not measurements**): 100 weddings a year, about 120 MB private storage each (originals, PDF, music, a short video), 25 published files each, 300 guests opening every file once.

| Item | Estimate | Cost |
|---|---|---|
| Storage after a year | about 12 GB | about $0.04–0.05 per month (10 GB free) |
| Writes (uploads, publish) | well under 1 M per month | $0 (free tier) |
| Guest reads per wedding | 7,500 media + 7,500 manifest reads = 15,000 Class B | $0 inside 10 M free; 20 busy weddings a month is 300,000 |
| Egress | 3 GB per wedding | **$0** (R2) |
| Worker requests | 7,500 per wedding, free plan covers about 13 fully attended weddings **per day** | $0; a busy Saturday could need Workers Paid ($5 per month) |
| Vercel bandwidth saved | about 3 GB per wedding | avoids a hard limit on Hobby |
| Image optimisation | sharp at publish time (free); Cloudflare Images / Resizing not used | $0 |

**No paid Cloudflare service is required to start.** Two things to confirm when you enable R2: Cloudflare may ask for a payment method even for the free tier, and Workers Paid ($5 per month) only becomes relevant on very busy days. I will not enable either without your approval.

## 7. Migration plan

1. **You:** create the Cloudflare account items (section 9). **Staging first:** `wediza-private-staging`, `wediza-published-staging`, a staging Worker, and the staging Supabase project.
2. **Code (this branch, after approval):** R2 mapping in `src/lib/storage.ts`, upload init/complete routes, publish/unpublish rewrite, manifest writer, Worker in `workers/media/`, Next.js fallback gateway, additive migration, tests. Provider switching stays environment-driven.
3. **Data:** nothing to move. The 2 production objects are test data scheduled for deletion on your confirmation. `scripts/migrate-storage.mjs` (dry run by default, never deletes, verifies sizes) is ready if you ever want a copy in either direction.
4. **Cutover (production, only after your explicit approval):** apply the additive migration; deploy the Worker; set the R2 environment variables and `MEDIA_BASE_URL` on Vercel; deploy the code. Existing Supabase Storage objects and buckets are left exactly as they are.
5. **Rollback:** switch the environment variables back to the Supabase values (the code supports both) and redeploy the previous build; drop the new columns (`supabase/rollback/...`). Anything written to R2 after cutover can be copied back with the copy script. The Worker can be left in place; it only serves what a manifest lists.
6. **Retire Supabase Storage** only after a quiet period you choose and a final inventory; nothing is deleted before that.

## 8. Test plan (staging, real R2 plus local simulation)

| Area | Test |
|---|---|
| Upload and retrieval | photo (small, 15 MB), music, 100 MB video via multipart; PDF generate and download |
| Direct R2 access | unauthenticated GET and LIST on both buckets and on `r2.dev` (must fail); presigned link after expiry (must fail) |
| Published media | Worker returns image, audio and video with Range; 304 on conditional requests |
| Unpublished media | request returns 404 the moment unpublish returns; derivatives deleted afterwards |
| Cross-wedding | asset of wedding A under slug B, bad ids, traversal, wrong method |
| Cache and republish | republish serves the new file; old epoch key never served |
| Worker failure | R2 error or timeout returns 502 without detail; fallback gateway works with `MEDIA_BASE_URL` switched |
| Concurrency | 200 parallel visitors on one wedding; manifest and object reads counted against free limits |
| Mobile | throttled 3G page load of a 25-photo site with derivatives |
| Local simulation | Worker unit tests against a fake bucket binding; `wrangler dev --local` (Miniflare) end to end |

Three items cannot be proven without real R2 and are explicit test targets: presigned multipart part uploads (Cloudflare's presigned-URL page lists PUT but does not mention multipart), browser CORS on the S3 endpoint, and lifecycle rules.

## 9. What I need from you (only after you approve this plan)

1. A Cloudflare account with R2 enabled.
2. Four private buckets: `wediza-private`, `wediza-published`, and staging copies of both. Leave **Public access disabled** (no r2.dev, no custom domain).
3. One R2 API token per environment, scoped to those buckets (Object Read and Write), put in `.env.staging` (and later in Vercel production). **Never in chat.**
4. Wrangler access to deploy the Worker to `workers.dev` (you run `wrangler login`, or give me a scoped API token in `.env.staging`).
5. Decisions: retention of private originals (section 5), video limits (100 MB, admin-only first), and presigned versus proxied links for admin and customer previews (section 4).

## 10. Implementation status (what was built, and what changed from the proposal)

**Built and tested locally** (storage tests run against a real S3-compatible server, the Worker against a fake R2 binding, retention against a real SQL engine, the browser code in headless Chromium; 629 unit tests plus 28 browser checks)

| Piece | Where |
|---|---|
| Two private buckets, logical-to-physical mapping, 5-minute signed links, presigned PUT and multipart, no public URLs in R2 mode | `src/lib/storage-layout.ts`, `src/lib/storage.ts` |
| Shared serving rules (manifest, assets, tokens, ranges, ETag/304, expiry) | `workers/media/src/core.ts` |
| Cloudflare Worker (R2 binding) and the Next.js `/media` fallback (same rules) | `workers/media/`, `src/app/media/w/[slug]/[asset]/route.ts` |
| Publish writes display copies then the manifest last; unpublish deletes the manifest first; daily reconciliation | `src/features/site/{publish,media,manifest,actions}.ts` |
| Published pages store asset ids; URLs built at render, password sites get short tokens, fail closed | `src/features/site/render-data.ts`, `src/lib/media-url.ts` |
| Direct photo upload with server verification | `src/features/inquiries/direct-upload.ts` |
| Admin music and video, multipart | `src/features/site/direct-media.ts` |
| Retention queue, confirmed deletion, customer-request deletion, staging cleanup | `src/features/media/`, `/admin/retention` |
| 5-minute link refresh on previews and admin pages | `src/lib/signed-links.ts`, `src/components/signed-link-refresher.tsx` |
| Browser compression and upload with progress | `src/lib/image-upload.ts` |
| Additive migration (`weddings.media_epoch`) and rollback | `supabase/migrations/20261212000001_media_r2.sql` |

**Differences from the first proposal**
- **No pending rows.** Direct uploads use a signed claim instead of a `pending` database row (the `uploads` table only allows four bucket names). A row exists only after the bytes are verified. The migration therefore adds a single column.
- **Retention deletes immediately on approval**, with the admin typing the project code, instead of a 30-day soft delete (which every upload query would have had to filter). Nothing is deleted without that approval.
- **Manifest carries the hosting-term end** (`expiresAt`): a site past its term stops serving media without a cron, and extending the term restores it.
- **Password-protected sites** get media only with a 12-hour token minted after unlock (`MEDIA_SIGNING_SECRET`, shared with the Worker); without the secret they show no media.
- **Display copies are one size** (2000 px long edge). Templates use one URL per photo today, so a 640 px thumbnail would be unused until they support responsive images.
- **Video** has the full upload pipeline (MP4, 100 MB, admin API) but no template shows it and there is no admin screen for it yet.
- **Replacing music** uploads a new file; the old private file is kept until the project's originals are deleted by retention.

**Not verified until staging** (these need real Cloudflare resources; the local stand-in cannot prove them)
1. R2 enforces the signed key, content type and exact length of a presigned PUT (`npm run test:staging` tests this; if R2 rejects a signed `content-length`, drop `contentLength` in `presignPut`, the server's size check still applies).
2. Multipart part uploads through presigned links, and that the CORS rule exposes `ETag` to the browser (checked in a real browser on staging).
3. Bucket CORS (site origin only), lifecycle rules (staging 1 day, abort incomplete multipart), and that neither bucket is reachable without credentials.
4. The Worker on `workers.dev`: manifest check on every request, ranges, 304, unpublish taking effect at once, password tokens.
5. Cross-bucket copy on R2, and listing performance.
6. Vercel: PDF generation for every design, the heavy `sage` / `peony` "full" PDFs and Chromium memory, a realistic customer PDF.
7. The whole customer workflow and publish / unpublish with asset cleanup, on the staging deployment.

## 11. Staging test runbook (needs your Cloudflare and staging Supabase access)

1. Create the four buckets, API tokens, CORS and lifecycle rules, and deploy the Worker with `--env staging` (`workers/media/README.md`).
2. Put the credentials in `.env.staging` (never committed): `STORAGE_LAYOUT=r2`, `S3_ENDPOINT`, `S3_REGION=auto`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `R2_PRIVATE_BUCKET=wediza-private-staging`, `R2_PUBLISHED_BUCKET=wediza-published-staging`, `MEDIA_BASE_URL`, `MEDIA_SIGNING_SECRET`, plus the staging database and the usual app variables. For the test suite also `TEST_S3_ENDPOINT`, `TEST_S3_ACCESS_KEY_ID`, `TEST_S3_SECRET_ACCESS_KEY`, `TEST_R2_PRIVATE`, `TEST_R2_PUBLISHED`, `TEST_CORS_ORIGIN`.
3. Apply to the **staging** database only: `supabase/migrations/20261211000001_security_step3.sql` and `20261212000001_media_r2.sql`.
4. `npm run test:staging` (storage, direct upload, multipart, publish / unpublish / reconcile, retention against the real buckets; refuses any bucket not named `-staging` or `-test`).
5. Deploy the branch to a Vercel preview with the staging variables; click through: customer form with a 6 MB phone photo, admin music and a 60 MB video, publish, open the Worker URLs on a phone, unpublish and reload, republish, generate PDFs for all designs, approve a preview and leave it open for 10 minutes while scrolling.
6. `node tests/browser/image-upload.mjs` and `node tests/security/scenarios.mjs` as before.

## 12. Production cutover and rollback (draft, for approval; nothing here has been run)

**Preconditions:** staging tests above all pass; you approve in writing; a Supabase backup exists; a quiet period.

**Cutover order**
1. Apply `20261211000001_security_step3.sql` and `20261212000001_media_r2.sql` to production (additive; the old code ignores them).
2. Create the production buckets and token, CORS and lifecycle rules; deploy the Worker (`npx wrangler deploy`) and set `MEDIA_SIGNING_SECRET` on it.
3. Set on Vercel: `STORAGE_LAYOUT=r2`, the R2 `S3_*` values, `R2_PRIVATE_BUCKET`, `R2_PUBLISHED_BUCKET`, `MEDIA_BASE_URL`, `MEDIA_SIGNING_SECRET`.
4. Deploy the branch. Existing Supabase Storage objects stay where they are. The two existing objects are test data; the one published test site must be republished (it will store its photos on R2).
5. Smoke test: upload a photo, publish, view on a phone, unpublish, reload, republish; generate a PDF.

**Rollback**
- Fast (minutes): set `STORAGE_LAYOUT` back to `supabase` and the old `S3_*` values, redeploy the previous build. Sites published on R2 (snapshot v2) need a republish on the old layout; the legacy code publishes as before.
- Data written to R2 after cutover can be copied back with `scripts/migrate-storage.mjs` (dry run by default, never deletes).
- Database: `supabase/rollback/20261212000001_media_r2.down.sql` and `20261211000001_security_step3.down.sql` (drop only what they added; back up first as described in each file).
- The Worker can stay deployed; it serves only what a manifest lists.

**After cutover** keep the Supabase Storage buckets untouched for a quiet period you choose, take a final inventory, and only then (with your explicit approval) retire them.
