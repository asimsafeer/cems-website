# Security notes (Phase 9)

## Headers
Set for every route in `next.config.ts` from `src/lib/security/headers.ts` (unit tested in `tests/int/securityHeaders.int.spec.ts`, checked on every route by `tests/e2e/security.e2e.spec.ts`):

| Header | Value |
|---|---|
| Content-Security-Policy | see below |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | camera, microphone, geolocation, payment, usb denied |
| Cross-Origin-Opener-Policy | `same-origin` |
| X-Frame-Options | `SAMEORIGIN` (matches `frame-ancestors 'self'`) |

`X-Powered-By` is switched off (`poweredByHeader: false`).

### CSP decision (nonce versus static)
A nonce-based CSP makes every page render per request (Next.js cannot add a nonce to a prerendered page). That would give up static generation, the cache and the performance budget for every public page. So the policy is static:

- `script-src 'self' 'unsafe-inline'` plus Cloudflare Turnstile and Vercel Analytics. `'unsafe-inline'` is needed for Next.js's own bootstrap scripts and the theme initialiser. **No `'unsafe-eval'` in production.**
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-src` Turnstile only, `connect-src` own origin, media host, R2 upload host, Turnstile and Vercel insights.
- `frame-ancestors 'self'`, not `'none'`: the admin's live preview shows the site in a frame on the same address. No other site can frame it.
- `upgrade-insecure-requests` only on an https site.

The site has no user-generated HTML (rich text is rendered through React), which keeps the exposure `'unsafe-inline'` creates small. If CEMS later wants a strict nonce policy, the cost is dynamic rendering of every page; revisit with Vercel's pricing in mind.

The admin uses the same policy. It was loaded in the browser test with zero CSP violations.

## Authentication and sessions
- Admin accounts lock for 10 minutes after 5 wrong passwords (`src/collections/Users/index.ts`). Payload cookies are `HttpOnly`, `SameSite=Lax` and `Secure` on https.
- The first-user sign-up path is closed unless `ALLOW_FIRST_USER=true` (never set in production; `scripts/check-production-readiness.ts` checks it).
- `cors` and `csrf` in `payload.config.ts` list only the site's own origin.
- Rotate `PAYLOAD_SECRET`, `CRON_SECRET`, `PREVIEW_SECRET` and `IP_HASH_SALT` for production (commands in `docs/production-config.md`).
- Optional: put `/admin` behind Cloudflare Access or an IP allow-list if CEMS wants a second gate. Not required for launch.

## Public API surface
- REST (`/api/*`) is the admin's own API. Public reads are limited to published content by each collection's access rule (`src/access/*`); personal data (`enquiries`, `applications`, `users`, `rate-limits`) is never publicly readable. `tests/int/accessMatrix.int.spec.ts` asserts the matrix for anonymous, viewer, editor and admin.
- Uploads (`/api/media`, `/api/documents`) need a login (`tests/e2e/security.e2e.spec.ts`).
- GraphQL stays on only because the Payload admin and the access tests use it; introspection and the playground are disabled in production and queries are limited to complexity 400.
- `/redirects-map` is an internal list for the redirect proxy and answers 404 without the shared secret.
- Form endpoints are rate limited (5 per 10 minutes per IP, 3 per hour per email) with Turnstile and a honeypot (Phase 8).

## Dependencies
`pnpm audit --prod` is clean. Three transitive packages are pinned to patched versions through `overrides` in `pnpm-workspace.yaml` (happy-dom, dompurify, esbuild under `@esbuild-kit`); remove the overrides once Payload ships releases that depend on the patched versions. Dependabot is on (`.github/dependabot.yml`); the lockfile is committed and installs use `--frozen-lockfile`.

## Redirects
Editors add redirects in the admin (Settings, Redirects). A redirect that points at itself, loops, or comes from `/`, `/admin`, `/api` is refused on save. Chains resolve to a single hop. Saved changes reach visitors within about 30 seconds (in-memory cache in `src/proxy.ts`).
