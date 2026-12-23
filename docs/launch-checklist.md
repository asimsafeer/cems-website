# Launch checklist and go / no-go

**Status key.** `AUTO` = verified by an automated check that was run (the check is named; result on the date shown). `HUMAN` = needs a person, an account or a real service; not done, no result claimed. `DEFER` = deferred with CEMS's written agreement (attach it). A box is ticked only when it was really done.

Last automated run: 2026-12-20, local production build against a seeded database. The same checks run in CI on every pull request; **all rows must be repeated against the production deployment** (column "On production").

## Production deployment log
**2026-12-22.** First production deployment at `https://cems-site.vercel.app` (Vercel project `cems-site`, Hobby plan). Imported content present (72 projects, 89 sitemap addresses). All public routes answer 200; old `.html` addresses 301; security headers and HSTS present; `/next/seed` removed (404).
- Vercel had no `IP_HASH_SALT`: generated and added to Production and Preview.
- `R2_PRIVATE_BUCKET` is **not set**: CV uploads on Careers are refused on production until a private bucket exists (by design, so CVs never reach the public media bucket).
- Media is served from Cloudflare's `pub-….r2.dev` development address. Cloudflare rate-limits it and does not support it for production: connect a custom media domain to the bucket and update `R2_PUBLIC_URL`.
- `NEXT_PUBLIC_SERVER_URL` is the `vercel.app` address and production is indexable. Change it to the real domain at DNS cutover (section D) and redeploy.
- Lighthouse (mobile, 2 runs, against the live address, first visits uncached): Home LCP 2.5–3.8 s, Projects 2.3–5.8 s, Hospitality 5.1–11.8 s (Turnstile loaded on page open: now deferred until the form is near), business pages TBT 220–245 ms (budget 200). Not yet passing 9.7 / 10.12; re-run after the media domain and the Turnstile change.
- Email retries: Hobby crons run once a day; `.github/workflows/jobs-runner.yml` calls the job endpoints every 10 minutes once the repository secrets `CRON_SECRET` (same value as Vercel production) and `SITE_URL` are set.

## A. Phase 9 acceptance (SEO, security, performance, accessibility)
| # | Criterion | Status | Evidence | On production |
|---|---|---|---|---|
| 9.1 | Every public route has a unique title, description, canonical, OG and Twitter tags; lengths within limits | AUTO | `pnpm check:seo` (crawl), `tests/int/seo.int.spec.ts` | [ ] |
| 9.2 | JSON-LD: Organization/LocalBusiness (Home, Contact), Hotel (Florid), BreadcrumbList, CreativeWork (case studies); Hotel data matches the page | AUTO builders and page wiring; validator run HUMAN | `tests/int/seo.int.spec.ts`; paste each page into Google Rich Results test | [ ] |
| 9.2b | JobPosting JSON-LD on Careers (one per open job) | AUTO emitted; validator run HUMAN | `tests/int/seo.int.spec.ts`; paste `/careers` into the Rich Results test | [ ] |
| 9.3 | `sitemap.xml` and `robots.txt` correct in production; previews `noindex`; admin and API not indexed | AUTO logic; production output HUMAN | `tests/int/seo.int.spec.ts` (robots and sitemap per environment) | [ ] |
| 9.4 | All 10 old `.html` URLs 301 in one hop; the 16 old WordPress URLs reach their new page; CMS redirects work; no loops | AUTO | `tests/e2e/redirects.e2e.spec.ts`, `tests/int/redirects.int.spec.ts`, save-time loop check | [ ] |
| 9.5 | Security headers on every route; CSP zero violations incl. admin; HSTS; introspection off | AUTO local; securityheaders.com grade HUMAN | `tests/e2e/security.e2e.spec.ts`, `pnpm check:headers <url>` | [ ] |
| 9.6 | `pnpm audit --prod` has no high or critical issues | AUTO | clean on 2026-12-20 | [ ] |
| 9.7 | Lighthouse mobile 90+ in four categories on every template; LCP, CLS, TBT budgets | HUMAN (CI workflow ready: `.github/workflows/lighthouse.yml`, `pnpm lighthouse:ci`); results are CI artifacts | | [ ] |
| 9.8 | axe zero serious/critical on every route, light and dark | AUTO | `pnpm test:a11y` | [ ] |
| 9.8b | Manual WCAG 2.2 AA checklist with tester name and date | HUMAN | `docs/accessibility-report.md` | [ ] |
| 9.9 | Keyboard-only tasks, no trap, focus not hidden, 200% and 400% zoom at 320 px | AUTO for traversal, size and reflow; task walk-through HUMAN | `tests/e2e/keyboard.e2e.spec.ts`, `reflow.e2e.spec.ts` | [ ] |
| 9.10 | Privacy page published, linked from footer and every form, text matches data handling | AUTO links; wording sign-off HUMAN | `tests/e2e/contact.e2e.spec.ts`, footer, hotel form; text in `scripts/lib/seedContact.ts` | [ ] |
| 9.11 | 404 and error pages tested; no stack trace or secret | AUTO | `tests/e2e/security.e2e.spec.ts` | [ ] |
| 9.12 | Analytics events fire once, no personal data | AUTO whitelist; network-panel inspection HUMAN | `tests/int/securityHeaders.int.spec.ts`, `docs/analytics.md` | [ ] |
| 9.13 | No route accidentally dynamic; revalidation still works | AUTO | `pnpm check:routes`, `tests/int/revalidation.int.spec.ts` | [ ] |

## B. Earlier phases (0 to 8)
Each phase's acceptance list is in `plan/phase-0X.md`. Re-run the whole automated suite on a staging deployment with production-like content, then tick:
| Phase | Automated coverage | Re-run on production |
|---|---|---|
| 0 Infrastructure | CI, preview deploys | [ ] |
| 1 Design system | `components.e2e`, `a11y.e2e`, int component tests | [ ] |
| 2 CMS and revalidation | `admin*.e2e`, `revalidation.int`, `accessMatrix.int` | [ ] |
| 3 Content import and redaction gate | `migrate-*.int`, `pnpm check:imported`, `pnpm check:relations`; **redacted PDFs signed off: HUMAN** | [ ] |
| 4 Home and About | `home.e2e`, `about.e2e` | [ ] |
| 5 Businesses | `business.e2e` | [ ] |
| 6 Hospitality and Poultry | `hospitality.e2e`, `poultry.e2e`, `pnpm check:weight` | [ ] |
| 7 Projects, case studies, documents | `projects.e2e`, project int tests | [ ] |
| 8 Contact, Team, Careers | `contact.e2e`, `team.e2e`, `careers.e2e`, `enquiries-admin.e2e`, `team.int`, `careers.int`, enquiry int tests. **HUMAN:** one real CV application end to end on staging with the private bucket and its CORS rule; one real delivery to the HR inbox (`docs/email-delivery-test.md`); real names, titles and consent for the Team page | [ ] |

## C. Phase 10 acceptance
| # | Criterion | Status | Notes | Done |
|---|---|---|---|---|
| 10.1 | Cross-browser matrix (Chrome, Safari, Firefox, Edge, iOS Safari, Android Chrome) at 360, 768, 1280, 1920 px; light/dark; reduced motion; JS off | AUTO for Chromium/Firefox/WebKit emulation (`E2E_MATRIX=1 pnpm test:e2e`); real devices or BrowserStack HUMAN | | [ ] |
| 10.2 | Content audit: CEMS reads every page; `pnpm check:content` clean on production data | HUMAN | list each page and the date CEMS signed it below | [ ] |
| 10.3 | Data completeness: zero unredacted documents, `needs-clearing` images, projects without business, missing consent, unconfirmed figures | `pnpm check:launch` (read only; run on production) | blanks listed with an owner in `docs/launch-data-report.md` | [ ] |
| 10.4 | Load test and failure drills | HUMAN on staging | `scripts/load/k6-smoke.js`, `docs/resilience-tests.md` | [ ] |
| 10.5 | Backup restore drill timed; deployment and migration rollback rehearsed | HUMAN | `docs/runbook.md` | [ ] |
| 10.6 | Monitoring and alerts live and tested; Search Console and Analytics set up | HUMAN | `docs/runbook.md` | [ ] |
| 10.7 | Production configuration, Turnstile production widget, Resend DNS (SPF, DKIM, DMARC), new secrets, editor accounts, signup closed, no seed data | `pnpm check:production <env file>` for shape; the rest HUMAN | `docs/production-config.md` | [ ] |
| 10.8 | Email test: a real enquiry per business inbox within 60 seconds, auto-reply arrives, DMARC passes, not in spam (Gmail, Outlook) | HUMAN | `docs/email-delivery-test.md` | [ ] |
| 10.9 | DNS cutover: lower TTL, add domains in Vercel, certificates, canonical host and www redirect, old site kept for rollback, old `.html` URLs 301 on the real domain | HUMAN | steps in section D | [ ] |
| 10.10 | Search Console verified, sitemap accepted | HUMAN | | [ ] |
| 10.11 | Editor (Umer) completes the training checklist unaided, including a project with photos and a PDF | HUMAN | `docs/editor-guide.md` | [ ] |
| 10.12 | Lighthouse 90+ in all four categories on every template in production; no console errors anywhere | HUMAN on production | `pnpm lighthouse:ci` with `LHCI_BASE_URL` | [ ] |
| 10.13 | Security re-check on production: headers grade A, no secrets exposed, admin only for named users, signup closed, introspection off, audit clean | `pnpm check:headers`, `pnpm audit --prod`, bundle-secret check in CI; grade scan HUMAN | | [ ] |
| 10.14 | Handover pack delivered; accounts transferred or ownership documented; support window agreed | HUMAN | `docs/handover.md` | [ ] |

## D. DNS cutover plan (HUMAN, in a quiet window)
1. A week before: lower the TTL of the current records to 300 seconds.
2. Vercel: add `cemsglobal.org` and `www.cemsglobal.org`; choose the canonical one and redirect the other to it. Wait for both certificates.
3. Keep the old site reachable under a temporary hostname for rollback.
4. Switch the DNS records in the quiet window. Check HTTPS on both, the ten old `.html` addresses and the 16 old WordPress addresses in `src/lib/legacyRedirects.ts` (301 to the new pages), `/robots.txt`, `/sitemap.xml`.
5. Update Google Business, LinkedIn, Facebook and Instagram links.
6. Search Console: verify the property, submit `sitemap.xml`, inspect the home page and one project page.
7. Smoke test, an enquiry from a phone on mobile data, analytics events, then watch the logs for 48 hours.
8. **Rollback:** point the DNS back to the old host (TTL is low) or promote the previous Vercel deployment.

## E. CEMS open items (plan/README.md section 5): resolve or defer in writing
| # | Item | Resolved or deferred (date, who) |
|---|---|---|
| 1 | Inbox addresses per business | |
| 2 | Permission to show client and partner logos | |
| 3 | Full name of the poultry partner | |
| 4 | Redacted work orders (launch needs) | |
| 5 | Year and client for about 40 MEP projects | |
| 6 | WhatsApp number, YouTube, office hours, Florid social links | |
| 7 | Founding year | |
| 8 | Job titles and full names for single-name staff | |
| 9 | BRT station names | |
| 10 | Photo licences or replacements (7 images marked needs clearing) | |
| 11 | Written consent for named reviewers and staff | |
| 12 | Florid room split | |
| 13 | Poultry biosecurity practices | |
| 14 | Sources for BRT claims | |

## F. Content sign-off by CEMS (written, one line per page)
Home ____  About ____  Energy ____  MEP ____  O&M ____  Hospitality ____  Poultry ____  Projects ____  Contact ____  Privacy ____  Team ____  Careers ____

## G. Go / no-go
Everything in A and C is ticked or has a signed deferral; E is resolved or deferred in writing.

Developer: ____________________  Date: __________      CEMS: ____________________  Date: __________
