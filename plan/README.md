# CEMS website: implementation plan

Rebuild of the approved static prototype in `site/` as a production website: Next.js + Payload CMS on Vercel. You implement one phase at a time. A phase is finished only when every acceptance criterion in its file passes.

Read order: this file, then `appendix-data-inventory.md` (the schema and behaviour source), then the phase you are on.

## 1. Stack decisions

| Layer | Choice | Notes |
|---|---|---|
| App | Next.js 16 App Router, TypeScript, Payload **3.96.x** embedded in the same app | Pin to the 3.x line. The `main` branch of `payloadcms/payload` is the 4.0 beta: read templates from tag `v3.96.0`, not `main` |
| Starting point | Payload `with-vercel-website` template (Deploy button in its README, then clone) or `npx create-payload-app@latest -t website --db postgres` | `with-vercel-website` cannot be chosen with `-t` |
| Node / package manager | Node `^22.23.5 || ^24.22.3`, pnpm | yarn 1.x is not supported by Payload |
| Database | Neon Postgres via `@payloadcms/db-postgres` | Pooled URL at runtime, direct URL for migrations. Do not use `@payloadcms/db-vercel-postgres` (depends on deprecated `@vercel/postgres`) |
| Media | Cloudflare R2 via `@payloadcms/storage-s3`, `clientUploads: true`, public custom domain | Free 10 GB, free egress. Client uploads avoid Vercel's 4.5 MB request limit. Fallback: Vercel Blob |
| Auth | Payload built-in `users` collection with roles | No Firebase. It adds nothing Payload does not already do |
| Email | `@payloadcms/email-resend` | Free tier is 3,000/month and **100/day**; each recipient counts |
| Spam | Cloudflare Turnstile + honeypot + rate limit | Verified server-side in the server action |
| Forms | Custom `enquiries` collection + server action | Not the form-builder plugin (per-business routing, Turnstile, retries) |
| Styling | Tailwind CSS with brand tokens, Archivo self-hosted via `next/font` | |
| Maps | React SVG components from `pakistan-districts.json` | No API key |
| Hosting | Vercel | **Hobby is non-commercial only. Use Pro ($20/mo) for the live company site.** Hobby cron runs once a day only |
| Analytics | Vercel Analytics | Cookieless, no banner |
| Tests / CI | Vitest, Playwright, axe-core, Lighthouse CI, GitHub Actions | |

URL scheme: `/businesses/{energy|mep|om|hospitality|poultry}`, `/projects/[slug]`, `/case-studies/[slug]`. Old `*.html` URLs 301 to the new ones.

## 2. Phase map

| Phase | File | Outcome |
|---|---|---|
| 0 | `phase-00.md` | Repo, infrastructure, CI, preview deploys |
| 1 | `phase-01.md` | Design system, site shell, shared accessible components |
| 2 | `phase-02.md` | CMS data model, roles, drafts, live preview, revalidation |
| 3 | `phase-03.md` | Content and media migration, redaction gate |
| 4 | `phase-04.md` | Home and About |
| 5 | `phase-05.md` | Business template: Energy, MEP, O&M |
| 6 | `phase-06.md` | Hospitality and Poultry |
| 7 | `phase-07.md` | Projects, case studies, documents |
| 8 | `phase-08.md` | Team, Contact, Careers, forms and email |
| 9 | `phase-09.md` | SEO, security, performance, accessibility |
| 10 | `phase-10.md` | QA, content sign-off, launch |

Each phase depends only on earlier phases.

## 3. Global Definition of Done (applies to every phase)

A phase passes only if all of these are true:

1. `pnpm lint`, `pnpm tsc --noEmit`, `pnpm test:int` and `pnpm test:e2e` pass in CI.
2. **No errors:** zero console errors or warnings, zero failed network requests, zero hydration warnings on every route built so far, at 360, 768, 1280 and 1920 px.
3. **No overflow:** no horizontal scroll at 320 px and up; no clipped text; long CMS strings (seed test content at 2x and 3x normal length) wrap or truncate by design.
4. **No underflow:** every list, chart, map, carousel, tab set and filter works with 0, 1 and many items and shows a designed empty state (not a blank gap, not a crash). Counters, bars and percentages never divide by zero.
5. **No mocks, no hardcoding:** no fake data, no placeholder or lorem text, no `href="#"`, no "coming soon", no TODO/FIXME, no dead links. Content that belongs to an editor comes from the CMS. A CI script (`pnpm check:content`) greps for these and crawls every internal link.
6. **CMS round trip:** every editable field changes the live page after publish; drafts stay private; unpublishing removes the page.
7. **Content rules** (enforced by `pnpm check:content` where possible):
   - no contract values, PO numbers, JV or partner company names on BRT work, no personal emails;
   - BRT figures: 300M+ journeys through the end of 2024, 86.5M in 2024, 300,000 to 345,000+ commuters a day, framed as what CEMS O&M made possible; never "74M passengers";
   - BRT appears on the O&M page only, not on Energy (including the nav dropdown subtitle on Energy);
   - Energy logo: `cems-energy-dark.png` on light backgrounds, `cems-energy.png` only on dark ones;
   - social links: LinkedIn, Facebook, Instagram only;
   - business pages show flagship projects only.
8. **Accessibility:** keyboard-only operation and a screen-reader check of every new interactive component; visible focus; `prefers-reduced-motion` respected; no autoplay without a visible pause control; no endless animation except the logo marquee; axe reports zero serious or critical issues.
9. **Performance:** Lighthouse mobile 90+ in Performance, Accessibility, Best Practices and SEO on each template built so far; LCP under 2.5 s; no layout shift from images (explicit dimensions).
10. **Security:** no secrets in the repo or client bundle; server-side validation on every write; access rules tested.

Note on link checks: Phases 4 to 6 link to `/projects/[slug]` and `/case-studies/[slug]`, which are built in Phase 7. The link crawler skips those two prefixes until Phase 7, which then re-runs it across every page built so far. Any other dead link fails the phase.

## 4. Decisions log (record each answer here as you get it)

| # | Decision | Recommended default | Answer |
|---|---|---|---|
| D1 | Stack | Next.js + Payload | Decided |
| D2 | New pages (project and case-study detail, careers, privacy, 404) | Build them, get Umer's OK | |
| D3 | URL scheme | `/businesses/energy` | Decided |
| D4 | Enquiry routing | One inbox per business once CEMS supplies them; `connect@cemsglobal.org` until then | Built in Phase 8: each business uses its `contactEmail` and falls back to the shared address; Florid falls back to its hotel inbox. **Open until CEMS supplies the addresses** |
| D5 | Florid enquiries | Own enquiry form plus link to floridhotels.com | |
| D6 | Design | Keep the prototype design, rebuild clean | Decided |
| D7 | Headcount shown on site (300+, 320+, 325 all appear) | One number from a CMS global, confirmed by CEMS | Applied: the `headcount` figure (320+), flagged for CEMS to confirm; Home, About and Team use it |
| D8 | Values list (Home has 4, About has 5) | One list in the CMS, used on both pages | Applied as one list of six (About's five plus Home's "Innovation") with the four Home values ticked; **pending CEMS** |
| D9 | Projects with no year or client (48 of 75 lack a year, 43 MEP rows lack a client) | Fields optional; UI shows nothing instead of a dash; CEMS fills in over time | Applied: both fields optional; counts are in the import report |
| D10 | Duplicate hydropower projects (Gabral Kalam, Daral Khwar, Karora appear under Energy and MEP) | One project record with two business tags | Applied: 75 rows became 72 projects |
| D11 | "100+ MEP projects" vs 53 MEP projects listed | CEMS confirms the true number; until then the stat is a CMS field | Applied: the `mep-projects` figure, flagged "waiting for CEMS" with a dashboard warning |
| D12 | Founding year (2017 vs "since 2019" on Energy) | CEMS confirms | |
| D13 | Web-sourced photos | Replace with CEMS photos or clear the rights; see Phase 3 | |
| D14 | Unredacted details in the work-order PDFs | Redact before upload; see Phase 3 | |
| D15 | Named guest reviewers and staff | Written consent recorded in the CMS | |
| D16 | Hosting plan | Vercel Pro for production | |
| D17 | Spelling and naming in the import (Mataltan to Matiltan, Mastij to Mastuj, Hydro Power to Hydropower, Qilla to Killa, "Bahrain, Swat", district names, six KP "Subdivision" shapes renamed FR Bannu and so on) | Normalise in one rule list; every change listed for approval | Applied in the import, **pending CEMS approval**: `docs/content-changes.md` |
| D18 | Region key for Oman (the prototype used `om` for both O&M and Oman) | Distinct keys | Applied: `oman` for the country, `om` stays O&M |
| D19 | Old `.html` addresses | 301 to the new routes | Applied in `next.config.ts` (`statusCode: 301`) and listed in the `redirects` collection; anchors need no row (the browser keeps the fragment) |
| D21 | CSP style, redirects, GraphQL, share image and other Phase 9 and 10 choices made without a reviewer | Recommended defaults | Applied: see `docs/decisions-phase9-10.md` |
| D20 | Client logos and display permission | Imported with the logo banner switched off per client | Applied; **waiting on CEMS** (section 5, item 2) |

## 5. Waiting on CEMS (none block the build; launch needs items 1, 2, 4, 10 and 11)

1. Inbox addresses per business.
2. Permission to show client and partner logos.
3. Full name of the poultry partner (`logos/rf.png`).
4. Redacted versions of the work orders (Phase 3 gate).
5. Year and client for about 40 MEP projects.
6. WhatsApp number, YouTube channel, office hours, Florid social links.
7. Founding year.
8. Job titles for the wider team; full names for single-name staff (Abid, Sohail, Obaid, Dr Inam); check "Saad Ashad" spelling.
9. BRT station names (the prototype lists 33 from public sources; the official line has about 30).
10. Photo licences or replacements: Mataltan hydropower, Haval showroom, Saif Star Tower rendering, KKIA, FC Hospital, IKD, BRT escalators ("via SkyscraperCity") and station night ("via Pinterest").
11. Written consent for named reviewers and staff.
12. Florid Deluxe vs Standard room split (24 rooms).
13. Poultry biosecurity practices (Dr Inam).
14. Sources for claims: BRT "31,000 tonnes CO2 a year", "1.5 MW back-up power", "45+ generators".

## 6. Folder layout once built

```
cems-website/            (new repo, created in Phase 0)
  src/app/(frontend)/    public site
  src/app/(payload)/     admin and API
  src/collections/       Payload collections
  src/globals/           Payload globals
  src/components/        UI components
  src/lib/               helpers (calc, filters, maps)
  migrations/            Payload migrations (committed)
  scripts/               migrate-content.ts, check-content.ts, optimise-images.ts
  tests/int, tests/e2e
site/                    the prototype (reference only, never deployed)
plan/                    these files
```
