# Logging

Everything people do on Wediza, and everything that fails, goes to the `activity_logs` table in Postgres and also to stdout as one JSON line per event (searchable in Vercel logs). Admins read it at **/admin/logs**. Project, billing and customer pages also show a "Change history" card.

No third-party service is involved.

## Logging a new event

```ts
import { log } from "@/lib/log";

log.info("order.update", { entity: { type: "orders", id: order.id }, meta: { changes } });
log.warn("upload.rejected", { meta: { reason: "too_large" } });
log.error("pdf.render_failed", { entity: { type: "weddings", id }, error: e });
```

- You don't pass the actor, request id, route, IP or user agent: they come from the request. An admin is identified by the session cookie. A customer on `/f/…` or `/p/…` is recorded as `tok_<first 16 hex chars of sha256(token)>`, the same hash as `token_hash` in the database. Everyone else is recorded as `guest`. For cron jobs and webhooks, pass `actor: { type: "system" }`.
- The write happens after the response (`after()`), rows are batched into one insert, and failures are swallowed (they fall back to `console.error`). A logging call can never fail or slow down a user action.
- Field-level diffs: `diffRecords(before, after, keys)` from `@/lib/log` returns `{ field: [old, new] }`. Put the result in `meta.changes` and the admin UI shows it as a diff.
- Server actions: wrap the action in `withLogging("action.<feature>.<name>", async function … )`. This logs `.start` and `.ok` at debug level with the duration, `.rejected` at warn level when the action returns `{ error }` (only the field names are kept, never the values), and `.failed` at error level with the stack. `redirect()` and `notFound()` count as success. Every exported action in `src/features/*/actions.ts` is already wrapped.
- Uncaught errors in pages, route handlers, actions and the proxy are recorded by `onRequestError` in `src/instrumentation.ts`, as `error.render`, `error.route`, `error.action` or `error.proxy`, with the digest. Errors already logged by `withLogging` or storage are not logged twice.
- Client React errors: the `error.tsx` boundaries and `global-error.tsx` POST to `/api/log/client` (limited to 10 per minute per IP and 300 per minute overall, 8 KB maximum), which records them as `error.client`.
- `audit()` from `@/lib/audit` still works and writes through the logger. Use `log` in new code.

## Event names

Event names are lowercase and dotted, in the form `<area>.<action>`. Suffixes: `_failed` for errors and `.rejected` for validation or business refusals.

| Area | Events |
|---|---|
| Admin auth | `admin.login`, `admin.logout`, `admin.login_failed`, `admin.login_denied`, `admin.password_changed`, `admin.password_change_failed` |
| Projects (weddings) | `project.create`, `project.update` (with diff), `project.status`, `project.archive`, `event.create`/`update`/`delete` |
| Customers | `customer.create`, `customer.update` (with diff), `customer.archive` |
| Billing | `package.create`/`update` (with diff), `addon.*`, `quote.save`, `quote.sent`, `payment.link`/`manual`/`cancel`/`refund`, `payment.<status>` (webhook), `receipt.generate`, `deliverable.*` |
| Templates / design | `template.version`, `template.status`, `design.save` |
| Settings | `settings.update` (with diff) |
| Customer form | `inquiry_form.open`, `inquiry_form.save`, `inquiry_form.submit`, `inquiry_form.validation_failed`, `inquiry_form.rate_limited`, `inquiry_form.save_failed`, `inquiry_form.send`/`revoke`/`reopen`/`convert` |
| Proofs | `preview.view`, `preview.pdf_download`, `preview.feedback`, `preview.approve`, `preview.send`, `preview.revoke` |
| Uploads | `upload.create`, `upload.delete`, `upload.rejected` |
| Kankotri / PDF | `kankotri.generate` (with size and render time), `kankotri.content`, `pdf.render_failed` |
| Wedding site | `site.publish`, `site.unpublish`, `site.content`, `site.expiry`, `site.music`, `rsvp.save_failed` |
| Infrastructure | `storage.upload_failed`/`download_failed`/`remove_failed`/`sign_failed`, `email.sent`, `email.send_failed`, `email.not_configured`, `db.*_failed`, `cron.daily`, `logs.prune_failed` |
| Errors | `error.render`, `error.route`, `error.action`, `error.proxy`, `error.client`, `action.<feature>.<name>.failed` |

## Levels and volume

- `LOG_LEVEL` sets the minimum level stored (`debug|info|warn|error`). The default is `info` in production and `debug` in development.
- `LOG_DEBUG_SAMPLE_RATE` is the fraction of debug events kept. The default is 0.1 in production and only applies when `LOG_LEVEL=debug`.
- Events below warn are dropped for prefetches, bots and crawlers, requests without a user agent, and `/api/health`. Static assets never reach the logger, because the proxy skips them.
- `LOG_STDOUT=off` turns off the JSON lines. `LOG_DB=off` turns off the database writes, for example for local load tests.

## Retention

`prune_activity_logs()` deletes `debug` and `info` rows after 90 days, and `warn` and `error` rows after 1 year. It runs:
- daily through pg_cron at 03:17 UTC, if the extension is available (the migration schedules it), and
- from the Vercel daily cron, `/api/cron/daily`, which is protected by `CRON_SECRET`.

The old `audit_logs` table is no longer written to. It is kept read-only, and the history cards still show its rows.

## Error-spike email

If `ADMIN_NOTIFY_EMAIL` and `GMAIL_USER` and `GMAIL_APP_PASSWORD` are set, more than `LOG_ALERT_THRESHOLD` errors (default 20) in 15 minutes sends one email through Gmail. At most one email is sent every 15 minutes across all instances. Set `LOG_ALERTS=off` to disable it.

## Redaction rules (src/lib/log/redact.ts)

Redaction is applied to every row before it reaches Postgres or stdout:

- **By key, at any depth.** If a key is, or ends with, password, secret, token, api key, cookie, authorization, auth, session, signature, otp, pin, card, email, phone, mobile or whatsapp, its value is replaced with `[REDACTED]`. This also catches keys like `bride_phone`, `owner_email` and `upload_token`.
- **By pattern, in every string** (including messages and stacks):
  - `/f/<token>`, `/p/<token>` and `/api/f|p/<token>` become `/f/[REDACTED]`.
  - Signed URL query strings (`X-Amz-*`, `Signature=`, `Expires=`, `token=`) are removed.
  - `Bearer …` and `Basic …` values and JWTs are removed.
  - `password=…`, `token=…` and similar pairs are removed.
  - Emails become `[email]`, and phone numbers with 10 to 13 digits become `[phone]`.
- **Never stored.** Request bodies, `FormData` and binary data are never stored. Values are truncated (4,000 characters per string, 100 keys, depth 6). Routes are stored without the query string.
- **IP addresses** are truncated: IPv4 to /24 (`a.b.c.0`) and IPv6 to /48.
- **Access.** RLS is on for `activity_logs` with no policies, and `anon` and `authenticated` have no grants. Reads go through `src/features/logs/queries.ts`, where every function calls `requireAdmin()`.

## Request ids

`src/proxy.ts` generates an `x-request-id` for every non-static request. The id is forwarded to the app, stored on every row and returned in the response header. In the admin UI, "All events in this request" filters by this id.
