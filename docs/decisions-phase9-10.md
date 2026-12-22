# Decisions taken while building Phases 9 and 10 (no one was available to ask)

Each was the plan's recommended default or the smallest safe choice. Change any of them by telling the developer.

1. **Static CSP, not nonce-based.** A nonce policy would make every page dynamic. See `docs/security.md`.
2. **`frame-ancestors 'self'`** instead of `'none'`, so the admin's live preview keeps working.
3. **Redirects from the CMS are served by `src/proxy.ts`** (Next 16's name for middleware) with a 30 second in-memory cache; the ten old `.html` addresses stay in `next.config.ts` (instant, 301).
4. **`/contact` stays dynamic** (reads the query string for prefill and issues a one-time form token). Listed in `scripts/check-routes-static.ts`.
5. **Sitemap and robots depend on the deployment**: only the production deployment is indexable (`VERCEL_ENV=production`, or a non-localhost site URL off Vercel). Previews and local builds answer `Disallow: /` and `noindex`.
6. **Share image** is one generated brand card (`/og`) used when a page has no image of its own.
7. **GraphQL kept** (tests and the admin use it) but locked down for production.
8. **Team and Careers** were finished afterwards (see `docs/phase8-forms.md`); both are in the sitemap, the test route lists and the Lighthouse URLs, and the Careers page emits JobPosting data for each open job.
9. **Test isolation.** Another process was using the same checkout, `.next` folder and the `cems_e2e` database while this work ran. Builds and test runs for this work used `NEXT_DIST_DIR=.next-p9` (supported by `next.config.ts`) and a separate database `cems_p9`.
10. **Phase 10 items that need people, accounts or real services** are written up with exact steps and left unchecked in `docs/launch-checklist.md`. Nothing there is marked passed unless it was run.
11. **Test results on 2026-12-20** (local production build, fresh database): lint, type check, 891 integration tests pass; 423 of 424 browser tests pass (the editor walkthrough spec was excluded, see below). The one failure is `projects.e2e` "filtering with a 4x slower CPU... no long task" (107 ms against a 100 ms limit), a timing test that depends on the machine. Not changed by this work; recheck in CI.
12. **Editor walkthrough spec on Windows.** `tests/helpers/db.ts` runs `execFileSync('pnpm', ...)`, which fails on Windows (ENOENT), so after that spec the Energy page is missing and the link, no-JS and business specs fail. Linux CI is unaffected. Fixed later (commit 18b0b2b): pnpm is started through a shell on Windows.
13. **CSRF list.** `payload.config.ts` now lists the site's own origin. Cookie sign-in from API calls therefore needs an `Origin` header (the admin's browser pages send it); `admin.e2e` was updated to send it.
14. **404 suggestions** are fetched by the browser from `/suggest` only when the 404 page shows, so the page list is not embedded in every page.
15. **Short descriptions** (under 50 characters) are padded with the company line so every page has a usable search snippet; editors should still write proper ones in the SEO tab.

16. **Careers choices.** CVs go straight to a private bucket by a signed link (the platform request limit would otherwise cap them near 4.5 MB); the no-script path posts the file in the form. The Careers page is rendered per visit because its form carries a signed token. The team email contains a link to the admin, never the CV. `CV_CAPTURE=1` is a CI and local stand-in for storage and is refused on production.
