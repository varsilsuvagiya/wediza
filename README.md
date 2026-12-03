# Wediza

A done-for-you digital wedding invitation studio. The studio designs and publishes everything; customers only submit details, review previews, approve and pay.

**Deliverables:** wedding invitation websites (`/w/<slug>`), Gujarati/Hindi/English Kankotri PDFs, animated openings, QR codes and WhatsApp sharing.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · next-intl (en/gu/hi) · Framer Motion · Supabase (Postgres, Auth, Storage, RLS) · Razorpay Payment Links · Resend · in-memory rate limiting · headless Chromium for PDFs · Vercel.

## What's where

| Area | Path |
|---|---|
| Marketing site (en/gu/hi) | `src/app/[locale]` |
| Admin dashboard | `src/app/admin` (login at `/admin/login`) |
| Customer details form | `src/app/f/[token]` |
| Customer preview & approval | `src/app/(sites)/p/[token]` |
| Published wedding sites | `src/app/(sites)/w/[slug]` |
| Template engine & 34 designs | `src/templates` (`engine/`, `sections/`, `themes/`, `kankotri/`) |
| Business logic | `src/features/*` |
| Database migrations & seed | `supabase/` |
| Docs | `docs/ARCHITECTURE.md`, `docs/SETUP.md`, `docs/DEPLOYMENT.md` |

## Workflow

Customer → details form link → inquiry converted to project → quote and advance (Razorpay or manual) → design (mix templates) → website content → preview link → feedback / approval → balance → Kankotri PDF → publish → deliveries tracked → hosting expiry reminders.

## Develop

```bash
npm install
cp .env.example .env.local      # fill in DATABASE_URL, S3_* + TOKEN_SECRET (see docs/SETUP.md)
npm run db:push                 # or: npx supabase db push --db-url "$DIRECT_URL" --include-seed
npm run dev
```

## Checks

```bash
npm run typecheck
npm run lint
npm test                        # unit tests (use this, not `npx vitest`, on Windows)
# smoke tests against a production build on port 3100:
NEXT_DIST_DIR=.next-test npm run build && NEXT_DIST_DIR=.next-test npx next start -p 3100
npm run test:e2e
```

`NEXT_DIST_DIR` keeps test builds out of `.next`, so they never disturb a running `next dev`.

## Deploy

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), including the pre-launch checklist.
