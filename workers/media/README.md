# wediza-media (published wedding media)

Serves `GET|HEAD /w/<slug>/<assetId>` from the **private** R2 bucket `wediza-published`. Nothing here is public by itself: a request
succeeds only if the wedding's manifest `state/<slug>.json` exists and lists the asset. Publishing writes the manifest last; unpublishing
deletes it first, so access ends immediately. Password-protected sites also need a short-lived `?t=` token minted by the app.

The serving rules live in `src/core.ts` and are shared with the Next.js fallback route (`/media/...`), so both behave identically.

## One-time setup (you do this; nothing here is automatic)
1. Cloudflare dashboard → R2 → create **four buckets**: `wediza-private`, `wediza-published`, `wediza-private-staging`, `wediza-published-staging`.
   Leave **Public access disabled** on all of them (no `r2.dev` URL, no custom domain).
2. R2 → Manage API tokens → create one token per environment with **Object Read & Write** limited to that environment's two buckets.
   Put them in `.env.staging` / Vercel as `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`; endpoint `https://<account id>.r2.cloudflarestorage.com`.
3. CORS on `wediza-private` (and the staging one) so browsers may PUT directly with presigned links, for your site only:
   ```json
   [{ "AllowedOrigins": ["https://wediza.vercel.app"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type", "content-length"], "ExposeHeaders": ["ETag"], "MaxAgeSeconds": 3600 }]
   ```
   (`npx wrangler r2 bucket cors set wediza-private --file cors.json`, or the dashboard.) `ExposeHeaders: ETag` is required for multipart uploads.
4. Lifecycle rules on `wediza-private`: delete objects under `staging/` after 1 day; abort incomplete multipart uploads after 1 day.
5. Deploy: `cd workers/media && npx wrangler login && npx wrangler deploy --env staging` (then production when approved).
6. Only for password-protected sites: `npx wrangler secret put MEDIA_SIGNING_SECRET --env staging` and set the same value as `MEDIA_SIGNING_SECRET` in the app.
7. Set `MEDIA_BASE_URL` in the app to the Worker's `https://…workers.dev` address.

## Cost
Free plan: 100,000 requests/day. Each media request is one Worker request plus one R2 read for the manifest (a Class B operation; the first
10 million per month are free) and one for the object. Egress from R2 is free. Workers Paid ($5/month) is only needed if a day exceeds the free requests.
