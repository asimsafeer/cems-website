# Phase 10: QA, content sign-off, launch

**Goal:** prove the whole site works, get CEMS to sign off the content, cut over to `cemsglobal.org`, and hand the site to its editors.

**Prerequisites:** Phases 0 to 9 complete; Vercel Pro plan active; per-business inbox addresses and open items from README §5 resolved or consciously deferred with CEMS's written agreement.

## Tasks

1. **Full regression.** Run the whole Playwright suite against a production-like build on a staging deployment with a copy of production content. Add a cross-browser matrix: last two versions of Chrome, Safari, Firefox, Edge, plus iOS Safari and Android Chrome (real devices or BrowserStack). Run at 360, 768, 1280, 1920 px, light/dark, reduced motion on/off, JS disabled (core content and forms still readable and submittable).
2. **Content audit.** Use `pnpm check:content` and a manual read-through of every page by CEMS: spelling, naming, figures, contact details, social links, BRT wording, Energy page free of BRT, no contract values / PO numbers / JV names / personal emails, no placeholder photos or text. Close each item in README §4 and §5 or record a deferral. Confirm: headcount (D7), values (D8), founding year (D12), "100+ MEP" statistic (D11), single-name staff, reviewers' consent, photo rights (replace or clear every `needs-clearing` image), redacted PDFs signed off.
3. **Data completeness check.** Admin dashboard shows zero: unredacted documents, `needs-clearing` images, projects without business, people without consent where required, `needsConfirmation` stats. Any intentionally blank fields (project year/client) are listed with an owner.
4. **Load and resilience.** Basic load test on key pages and the form endpoints (for example k6, 50 virtual users); confirm rate limiting still protects forms; simulate Neon cold start, Resend outage and R2 outage to verify graceful behaviour (stale pages continue to serve; forms store and retry).
5. **Backup and recovery.** Neon point-in-time restore tested on a scratch branch; R2 bucket versioning or a nightly sync to a second bucket; a restore runbook in `docs/runbook.md` including how to roll back a Vercel deploy and a migration.
6. **Monitoring.** Vercel log drain or alerts for error rate, uptime monitor on `/`, `/contact` and the form endpoint, email alert on failed enquiry notifications, Search Console and Vercel Analytics set up.
7. **Production configuration.** Production env vars; production Turnstile widget for `cemsglobal.org`; Resend domain DNS (SPF, DKIM, DMARC) verified for the production domain; `PAYLOAD_SECRET`/`CRON_SECRET`/`PREVIEW_SECRET` newly generated; admin users created for Umer and any editors with the `editor` role; the first-user signup path disabled; default seed/test data absent.
8. **DNS cutover.** Lower DNS TTL in advance; add `cemsglobal.org` and `www` to Vercel; verify certificates; set the canonical host and a `www` to apex (or inverse) redirect; switch DNS during a quiet window; keep the old site reachable under a temporary hostname for rollback; confirm redirects from old `*.html` URLs on the real domain. Update Google Business, LinkedIn, Facebook and Instagram links to the new URL if needed.
9. **Search Console.** Verify the property, submit `sitemap.xml`, inspect the home page and a project page, check coverage over the first weeks.
10. **Editor handover.** Write `docs/editor-guide.md` (and a 10 to 15 minute screen recording) covering: logging in, editing page text and images, adding/editing a project, case study, person, job, review, FAQ; uploading redacted PDFs and the redaction rules; image rules (alt text, size, rights); preview and publish; scheduling; reading enquiries and applications; redirects; what not to do (content rules). Train Umer in a live session and have them complete a checklist unaided (add a project with photos and a PDF, change a page's text, publish a job, read an enquiry).
11. **Handover pack.** README, runbook, env table, accounts and ownership list (who owns Vercel, Neon, Cloudflare, Resend, GitHub), renewal dates, cost summary, the decisions log, the `plan/` folder archived, a 30-day post-launch support window and a bug-report template.
12. **Launch checklist and go/no-go.** One page signed by the developer and by CEMS with the acceptance criteria below. After go-live: smoke test, enquiry test from a phone on mobile data, check analytics, check the sitemap in Search Console, watch logs for 48 hours.

## Files touched
`docs/runbook.md`, `docs/editor-guide.md`, `docs/launch-checklist.md`, DNS records, Vercel/Neon/Cloudflare/Resend production settings.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies in full to every route, plus:

- [ ] Every acceptance checklist from Phases 0 to 9 is re-run on the production deployment and recorded as passed in `docs/launch-checklist.md` (no unchecked box without a signed deferral).
- [ ] Cross-browser matrix passes with zero functional defects; visual differences reviewed and accepted.
- [ ] A new editor (Umer) completes the editing checklist unaided, including adding a project with photos and a redacted PDF, and sees it live on the site after publishing.
- [ ] Content sign-off recorded by CEMS in writing for each page; every item in README §5 is resolved or deferred in writing; the site contains no placeholder, TODO, lorem, "coming soon" or unresolved `needsConfirmation` content (`pnpm check:content` clean on production data).
- [ ] Production email test: a real enquiry from an external mailbox reaches each business inbox within 60 seconds and the auto-reply arrives; DMARC passes; messages do not land in spam on Gmail and Outlook test accounts.
- [ ] Backup restore drill completed once and timed; rollback of a deployment and of a migration rehearsed.
- [ ] Monitoring and alerts are live and tested (trigger a test alert).
- [ ] Lighthouse mobile 90+ in all four categories on every template in production; Core Web Vitals field data collection enabled; no console errors anywhere.
- [ ] DNS cutover complete: apex and `www` both serve over HTTPS with valid certificates; old `*.html` URLs 301 correctly; Search Console verified and the sitemap accepted without errors.
- [ ] Security re-check on production: headers grade A, no secrets exposed, admin accessible only to named users, signup closed, GraphQL introspection off, dependency audit clean.
- [ ] Handover pack delivered; accounts transferred or ownership documented; post-launch support window agreed.

## Verification
Signed go/no-go checklist; post-launch 48-hour log review; Search Console coverage after one week.

## Out of scope
New features (Urdu translation, booking engine, staff login, WhatsApp button until a number exists) are v2.
