# Phase 9: SEO, security, performance, accessibility

**Goal:** make the whole site discoverable, secure, fast and WCAG 2.2 AA compliant, and add the pages that complete the site (privacy, 404).

**Prerequisites:** Phases 1 to 8 complete.

## Tasks

### SEO
1. **Metadata** via `generateMetadata` for every route: unique title (pattern `Page | CEMS`), description (editable in the CMS SEO fields, with length guidance 50 to 160), canonical URL, Open Graph and Twitter cards with a 1200x630 image (CMS or auto-generated with `ImageResponse` from the title and brand), `robots` (noindex on preview, lab route, admin).
2. **Structured data (JSON-LD):** `Organization` and `LocalBusiness` (name, address, phone, email, social profiles, logo) on Home/Contact; `Hotel` for Florid (address, phone, amenities from facilities, image, aggregate rating only if real review data exists); `BreadcrumbList` on inner pages; `Article`-like `CreativeWork` for case studies; `JobPosting` for open jobs. Validate with the Rich Results test.
3. **`sitemap.xml`** generated from published content (pages, businesses, projects, case studies, jobs) with `lastmod`; **`robots.txt`** allowing the site, disallowing `/admin`, `/api` and preview, pointing at the sitemap.
4. **Redirects:** the `redirects` collection serves 301s (old `*.html`, old anchors map to new sections) through Next middleware or `next.config` generated at build; editors can add redirects; loop detection. Add 404 handling that suggests nearby pages.
5. **Favicon set** and web manifest (SVG + PNG 192/512, Apple touch icon, theme colour), `lang="en"`, `hreflang` not needed yet but keep i18n-ready routing structure.
6. **404 and error pages:** branded 404 with search-free helpful links; `error.tsx` and `global-error.tsx`; no stack traces.
7. **Privacy page** `/privacy` from `privacy-page` global (rich text: what is collected by forms, Turnstile, analytics, retention, contact for requests); linked from the footer and every form.

### Security
8. **Headers** (in `next.config` or middleware): CSP with nonces (no `unsafe-inline` scripts; allow Turnstile, Vercel Analytics, the media host; frame-ancestors none), HSTS (1 year, includeSubDomains), `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (deny camera, mic, geolocation), `Cross-Origin-Opener-Policy`. Admin paths get their own CSP that works with Payload.
9. **Secrets and auth review:** no secrets in the client bundle; `PAYLOAD_SECRET` rotated for production; admin protected by lockout; consider IP allow-listing or Cloudflare Access for `/admin` if CEMS wants it; cookies `Secure`, `HttpOnly`, `SameSite=Lax`; CORS/CSRF settings explicit in `payload.config`.
10. **Dependency and supply-chain:** `pnpm audit` clean of high/critical; lockfile committed; Dependabot on.
11. **Abuse limits:** API rate limits on public endpoints (GraphQL playground off in production, introspection off, depth/complexity limits, REST limited to what the site needs); upload endpoints require auth.

### Performance
12. **Budgets:** Lighthouse CI on every template (Home, About, each business, Hospitality, Poultry, Projects, a project, a case study, Contact, Team, Careers, Privacy, 404) mobile: Performance 90+, Accessibility 100 target (90 minimum), Best Practices 95+, SEO 100; LCP under 2.5 s, INP under 200 ms, CLS under 0.05; JS per route under 170 KB gzipped for static pages; images all through `next/image` with correct `sizes`; fonts preloaded; third-party scripts limited to Turnstile (loaded only on pages with forms) and Vercel Analytics.
13. **Image delivery:** confirm R2 originals (1600px max) are served through `next/image` optimisation with AVIF/WebP; no double-processing; cache headers immutable; `priority` only on the LCP image per page.
14. **Caching:** static generation + on-demand revalidation verified; no route is accidentally dynamic (check build output for `ƒ` routes that should be static); Payload API calls batched per request.

### Accessibility
15. **Audit all routes** with axe in CI plus a manual WCAG 2.2 AA checklist: keyboard-only completion of every task (navigate, filter projects, open lightbox, select room, use estimator, submit forms); focus visible and not obscured by the sticky nav (`scroll-padding`, `scroll-margin`); target size at least 24x24 CSS px; no keyboard traps; reduced motion; zoom to 200% and 400% reflow at 320 px without horizontal scroll; text spacing override test; colour contrast in light and dark; forced-colors mode sanity; screen-reader pass (VoiceOver + NVDA if available) for menu, tabs, lightbox, map, organogram, forms.
16. **Fix list from the prototype** is closed out: pause controls everywhere; tab patterns; dialog behaviour; map and organogram keyboard access; duplicate marquee hidden; live regions quiet; heading levels sequential; landmark labels have roles; `aria-pressed` vs tabs used correctly; link text meaningful ("Explore CEMS Energy", not bare "Explore →" when ambiguous: add visually hidden context).

### Analytics
17. **Vercel Analytics** plus custom events (no personal data): `enquiry_submitted` (business and type only), `application_submitted`, `document_downloaded` (project slug), `estimator_used`, `outbound_click` for floridhotels.com and social links. Events documented in `docs/analytics.md`; none fire before the page is interactive; none include form content.

## Files touched
`src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/app/(frontend)/privacy/page.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`, `next.config.ts`, `middleware.ts`, `src/lib/seo/*`, `lighthouserc.js`, `.github/workflows/lighthouse.yml`, `docs/analytics.md`.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] Every public route has a unique title, description, canonical URL, OG/Twitter tags; a script crawls the sitemap and fails on missing or duplicate titles/descriptions or titles/descriptions outside length limits.
- [ ] JSON-LD validates (Rich Results test or schema validator) for Organization/LocalBusiness, Hotel, BreadcrumbList, case studies and job postings; Hotel data matches the visible page.
- [ ] `sitemap.xml` and `robots.txt` are correct in production configuration; preview deployments are `noindex`; admin and API are not indexed.
- [ ] All 10 old URLs plus anchors return 301 to the correct new page in a single hop (test); redirects added in the CMS take effect after publish; no redirect loops.
- [ ] Security headers present on all routes (verify with a header scanner, target A grade on securityheaders.com); CSP produces zero violations in the browser console on every route and in the admin; HSTS set; GraphQL introspection off; public API exposure reviewed and documented.
- [ ] `pnpm audit --prod` shows no high or critical issues.
- [ ] Lighthouse CI passes the thresholds above on every template in CI (Performance 90+, Accessibility 90+ with a target of 100, Best Practices 90+, SEO 90+; Core Web Vitals within budget); results archived as CI artifacts.
- [ ] axe-core in CI reports zero serious and critical issues on every route in light and dark; manual WCAG 2.2 AA checklist completed and stored in `docs/accessibility-report.md` with the tester name and date.
- [ ] Keyboard-only test: all tasks completable; no keyboard trap; focus never hidden behind the sticky header; 200% and 400% zoom pass at 320 px width with no horizontal scroll.
- [ ] Privacy page published, linked from the footer and from each form; the privacy text matches actual data handling (reviewed against `enquiries`, `applications`, Turnstile, analytics).
- [ ] 404 and error pages tested (unknown URL, a thrown server error in a test route); no stack traces or secrets exposed.
- [ ] Analytics events fire once per action with no personal data (inspected in the network panel); nothing fires on pages without consent needs beyond cookieless analytics.
- [ ] No route is unintentionally dynamic; revalidation still works after the security/caching changes (re-run the Phase 2 and Phase 7 revalidation tests).

## Verification
`pnpm lighthouse:ci`, `pnpm test:a11y`, securityheaders.com scan, Rich Results test, manual screen-reader and zoom passes.

## Out of scope
Content changes and the launch cutover (Phase 10).
