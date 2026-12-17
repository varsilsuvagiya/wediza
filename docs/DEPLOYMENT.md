# Wediza — Production deployment

One Next.js app on **Vercel** + one **Supabase** project, used only as a plain PostgreSQL database (`DATABASE_URL`) and S3-compatible file storage (`S3_*`). No Supabase SDK, Auth or REST API is used, so either part can move to another Postgres or S3 provider by changing env. Every wedding site is served by the same app at `/w/<slug>` (optionally `<slug>.<your-domain>`); there is no per-customer deployment.

## 1. Accounts and plans

| Service | Plan | Why |
|---|---|---|
| Vercel | **Pro** | Commercial use is not allowed on Hobby; PDF/receipt rendering needs 60 s functions; cron |
| Supabase | **Pro** | Daily backups, no project pausing |
| Razorpay | Live account (KYC) | Payments |
| Gmail | Free (about 500 emails/day) | Emails via a Gmail app password |

## 2. Supabase

1. Create the project in **Mumbai (ap-south-1)**.
2. Apply the schema:
   ```bash
   npx supabase db push --db-url "$DIRECT_URL" --include-seed   # first time
   npx supabase db push --db-url "$DIRECT_URL"                  # later migrations
   ```
3. **Authentication → Sign In / Providers:** turn **off** "Allow new users to sign up".
4. (Supabase Auth is not used: admin login lives in `admin_users` / `admin_sessions`.)
5. Create the admin from your machine with the production env loaded:
   ```bash
   node scripts/admin/set-admin.mjs --email you@your-domain.com --name "Owner" --password "a-long-password"
   ```
6. Storage buckets (`customer-private`, `wedding-public`, `deliverables`, `studio-assets`) are created by migration 3. Do not make `customer-private` or `deliverables` public.
7. Use a strong database password; store `DIRECT_URL` only in your password manager and local `.env`.

## 3. Vercel

1. Import the Git repository. Framework: Next.js. Build command: `npm run build`.
2. Region: **Mumbai (bom1)** to sit next to Supabase.
3. Add environment variables (Production, and Preview if you use it):

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | ✅ | `https://your-domain.com` (no trailing slash) |
| `DATABASE_URL` | ✅ | **secret**. Pooled Postgres URL (Supabase: Transaction pooler, port 6543) |
| `S3_ENDPOINT`, `S3_REGION` | ✅ | S3-compatible storage (Supabase: Storage → Settings → S3 connection) |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | ✅ | **secret** |
| `STORAGE_PUBLIC_URL` | ✅ | base URL of public buckets (Supabase: `https://<ref>.supabase.co/storage/v1/object/public`) |
| `TOKEN_SECRET` | ✅ | 64 hex chars: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CRON_SECRET` | ✅ | random string; Vercel sends it to the cron route |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | ✅ for payments | use **test** keys first |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_NOTIFY_EMAIL` | recommended | Gmail address + 16-character app password; optional `EMAIL_FROM_NAME` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CONTACT_EMAIL` | recommended | shown on the marketing site |
| `BUSINESS_NAME`, `BUSINESS_ADDRESS`, `BUSINESS_GSTIN` | optional | printed on receipts |
| `NEXT_PUBLIC_ROOT_DOMAIN` | optional | enables `<slug>.<root>` wedding subdomains |
| `PDF_RENDER_ORIGIN` | optional | only if the app is behind a proxy that changes the origin |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | optional | GA4 Measurement ID `G-XXXXXXXXXX`. Unset or invalid → no GA code at all. Set for **Production and Preview**. See `docs/SEO_ANALYTICS.md` |
| `NEXT_PUBLIC_GSC_VERIFICATION` | optional | Search Console meta-tag token (only for a URL-prefix property; a Domain property uses DNS TXT instead) |
| `NEXT_PUBLIC_GA_DEBUG` | optional | `1` turns on GA `debug_mode` (events show in GA DebugView). Preview only; leave unset in Production |

Do **not** set `DIRECT_URL` on Vercel; it is only for running migrations.

`NEXT_PUBLIC_*` values are baked in at build time: after adding or changing the GA / Search Console variables, **redeploy** (Deployments → ⋯ → Redeploy) for them to take effect. The CSP in `next.config.ts` adds Google's origins to marketing pages only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is valid.

4. Deploy. The admin login password must be **8+ characters** in production.

## 4. Domains

- Add `your-domain.com` (and `www`) in Vercel → Domains.
- **Wedding subdomains (optional):** add a wildcard domain `*.your-domain.com` in Vercel (requires Vercel nameservers for the wildcard certificate), then set `NEXT_PUBLIC_ROOT_DOMAIN=your-domain.com`. `rahul-weds-priya.your-domain.com` then serves `/w/rahul-weds-priya`.
- Custom per-customer domains (e.g. `rahulpriya.com`) are not automated yet: the `domains` table is ready; mapping them needs the Vercel Domains API plus an Edge Config lookup in `src/proxy.ts`.

## 5. Razorpay

1. Dashboard → Settings → API Keys → generate keys → set `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
2. Settings → Webhooks → Add:
   - URL `https://your-domain.com/api/webhooks/razorpay`
   - Events: `payment_link.paid`, `payment_link.expired`, `payment_link.cancelled`, `refund.processed`
   - Secret → `RAZORPAY_WEBHOOK_SECRET`
3. Test with test keys: create a payment link from a project's Billing page, pay with Razorpay test UPI/card, confirm it turns **Received**. Then switch to live keys.
4. Invalid or unsigned webhook calls are logged in `payment_webhook_events` (`signature_valid = false`) and ignored.

## 6. Email (Gmail)

Turn on 2-Step Verification for the Gmail account, create an app password (Google Account → Security → App passwords), then set `GMAIL_USER` and `GMAIL_APP_PASSWORD`. Emails are sent from that Gmail address; `EMAIL_FROM_NAME` sets the display name. Every send is logged in `notifications`; unsent emails show `status = failed` with the reason.

## 7. Scheduled job

`vercel.json` runs `GET /api/cron/daily` at **03:30 UTC (09:00 IST)**. It emails a digest (weddings this week, deadlines, stale previews, expiring payment links) and one-time hosting-expiry reminders at 14 and 3 days. Test manually:
```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://your-domain.com/api/cron/daily
```

## 8. PDF rendering

Kankotri and receipt PDFs use headless Chromium (`@sparticuz/chromium` on Vercel). Functions are set to 60 s. If rendering fails on Vercel, check the function logs for Chromium launch errors; the fallback is a small separate render service pointed to by `PDF_RENDER_ORIGIN`.

## 9. Before going live — checklist

- [ ] Admin password changed from any development password (Settings → Password)
- [ ] Supabase sign-ups disabled; database password rotated
- [ ] All ✅ variables set; Settings → Integrations shows them configured
- [ ] Razorpay test payment → webhook → Received; then live keys
- [ ] Legal pages reviewed (`src/content/legal.ts`): legal name, address, grievance contact
- [ ] Gujarati/Hindi copy reviewed by a native speaker (`messages/*.json`, `src/templates/kankotri/strings.ts`)
- [ ] Sample testimonials remain hidden in production (they are, by design) until real ones exist
- [ ] Supabase backups enabled (Pro); test a restore once
- [ ] `npm run typecheck && npm run lint && npm test` pass on the release commit
- [ ] Search Console verified, sitemap submitted; GA4 Realtime shows a visit after accepting the cookie banner (`docs/SEO_ANALYTICS.md`)

## 10. Operations

- **Backups:** Supabase Pro daily backups (7 days). Storage files are not in database backups; export important deliverables periodically.
- **Logs:** Vercel → Logs (webhooks, cron, PDF rendering). Admin actions are in the `audit_logs` table (append-only).
- **Migrations:** add a new file in `supabase/migrations/`, test locally, then `npx supabase db push --db-url "$DIRECT_URL"` before deploying code that needs it.
