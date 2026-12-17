# Wediza — Local Setup

Requirements: Node 22+, npm 10+. No Docker needed (uses a hosted Supabase project).

## 1. Install
```bash
npm install
cp .env.example .env.local
```

## 2. Supabase project
1. Create a project at https://supabase.com (region: **Mumbai / ap-south-1**).
2. Project Settings → API: copy the URL and the anon key, plus the **service_role** key, into `.env.local`.
   The service_role key bypasses all security. Keep it server-side only: never prefix it with `NEXT_PUBLIC_` and never commit it.
3. Authentication → Sign In / Providers: **turn off "Allow new users to sign up"**. The app does not use Supabase Auth; this just keeps it closed.
4. Generate `TOKEN_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

## 3. Apply database migrations
```bash
npx supabase login            # opens browser once
npm run db:link -- --project-ref <your-project-ref>
npm run db:push               # applies supabase/migrations + seed.sql
npm run db:types              # regenerates src/lib/db/types.ts
```

## 4. Create the admin account
Admin login is the app's own (`admin_users` + `admin_sessions`), not Supabase Auth.
```bash
node scripts/admin/set-admin.mjs --email you@your-domain.com --name "Owner" --password "a-long-password"
```
Run the same command again to reset a password (it also signs that admin out everywhere).

## 5. Run
```bash
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm test           # use this, not `npx vitest` (Windows drive-letter fix in scripts/test.mjs)
```

## 6. Kankotri PDF rendering
PDFs are rendered server-side by headless Chromium from `/print/kankotri/[id]` (real text, embedded fonts).
- **Local:** uses the browser installed by `npx playwright install chromium`, or set `CHROMIUM_EXECUTABLE_PATH`.
- **Vercel:** uses `@sparticuz/chromium` automatically. The route has `maxDuration = 60`; keep the Vercel plan's function limit at or above that.
- The renderer fetches the print page from the request origin. Behind a proxy or custom domain, set `PDF_RENDER_ORIGIN`.
- Print pages require a signed 5-minute token (or an admin session for previews); without one they return 404.
- Sample: `/print/kankotri/demo?lang=gu&format=two&size=a5&theme=kesariya` (sample data only).

## 7. Analytics and Search Console (optional)
Google Analytics 4 and Search Console verification are off unless these are set in `.env.local`:
- `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX`: loads GA4 on the marketing site only (never on `/admin`, `/f`, `/p`, `/w`, `/demo`, `/print`, `/pay`, `/api`), behind a cookie banner. An invalid value logs one warning and stays off.
- `NEXT_PUBLIC_GSC_VERIFICATION=<token>`: adds `<meta name="google-site-verification">` to marketing pages.
- `NEXT_PUBLIC_GA_DEBUG=1`: GA `debug_mode`, so your events show in GA → Admin → DebugView.

These are build-time values: restart `npm run dev` after changing them. Details, event list and GA settings: `docs/SEO_ANALYTICS.md`.
