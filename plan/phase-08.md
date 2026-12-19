# Phase 8: Team, Contact, Careers, forms and email

**Goal:** the Team page (organogram), the Contact page with a real enquiry pipeline, the hotel enquiry, and Careers with a working application flow. Everything that sends or stores data is real, secured and tested.

**Prerequisites:** Phases 1 to 3 and 6 (the hotel form UI). Resend domain verified in Phase 0. Read `appendix-data-inventory.md` sections G, H, L.

## Tasks

### Enquiry pipeline (build first)
1. **Server action** `submitEnquiry` and route-level fallback for no-JS (progressive enhancement: the form posts to the action). Steps: parse with zod (limits: name 2 to 100, org up to 150, email RFC-valid and up to 254, phone optional with a permissive international pattern, message 5 to 5,000, business and type from the CMS lists, consent must be true); honeypot field; Turnstile token verification (server side, with the connecting IP); rate limit (per IP: 5 per 10 minutes; per email: 3 per hour; store counters in Postgres or Vercel KV, not in memory since functions are stateless); store the enquiry (fields, consent text and timestamp, IP hash with a salt, user agent, status).
2. **Email.** Notification to the business inbox from `businesses[].contactEmail` (fall back to `site-settings.contactEmail` until CEMS supplies per-business addresses, D4), `replyTo` the sender, subject from the business `subject` field, plain text and HTML bodies listing every field; auto-reply to the sender from the verified domain (never from the sender's address) with a copy of their message, the business name and expected response wording from the CMS. Record `notificationStatus` and `autoReplyStatus` (sent, failed + reason) on the enquiry; retry failures through the jobs queue (3 attempts with backoff); the user never sees "now email us instead": if sending fails after the record is saved, show success with the reference number (the team still has it) and alert admins by email/dashboard.
3. **Hotel enquiry** (`submitHotelEnquiry`): same pipeline plus dates (check-in today or later, check-out after check-in, max stay 60 nights), guests 1 to 50, room type from `rooms`, package; routes to the hotel inbox.
4. **Careers application** (`submitApplication`): name, email, phone, role (from open jobs or "General application"), message, CV file (PDF only, check the magic bytes not just the extension, max 5 MB), consent; upload straight to a private R2 prefix through a presigned URL or via the action with a size cap; store in `applications`; notify HR inbox with a signed, expiring admin link (not an attachment); auto-reply.
5. **Admin:** `enquiries` and `applications` list with filters (business, status, date), read-only fields, an "internal notes" field and status (new, handled, spam), export CSV, retention note (delete after N months configurable), no public read.
6. **Spam and abuse tests:** missing/invalid Turnstile token rejected; honeypot filled rejected silently (and logged); duplicate rapid submission rate-limited with a friendly message; oversized and wrong-type files rejected; header injection attempts in name/email are rejected; HTML in messages is escaped in emails and admin.

### Contact (`/contact`)
7. **Hero** (h1, lead, three quick cards: phone, email, visit; follow links), **form** (fields per appendix H, business pills and type pills as accessible radio groups with arrow keys, guidance text per business, auto type switch for Florid, careers guidance, placeholder per type, query-string prefill from `?business=`, `?type=`, `?message=` used by the estimator and package CTAs, labels, `aria-invalid`, `aria-describedby`, inline errors that clear on fix, focus moves to the first error, submit button shows progress and prevents double submit, real success panel with a reference number and a "Send another" button, real error panel with retry), **office card** (address, phone, email from settings, Get directions link), **social cards** (LinkedIn, Facebook, Instagram only, from settings; the prototype's `.pending` style is not used), **Florid card**, **FAQ** (6 from `faqs`, answers with real `tel:` and `mailto:` links, native `details`).
8. Remove dead prototype code (unused marquee data, routing panel, SDG styles, `MAIL` constant).

### Team (`/team`)
9. **Hero** with figures from `stats` (leaders and units computed, people count from D7), crowd of 10 avatars with visible names (not hover-only), wave animation off by default or with a pause, and none under reduced motion.
10. **Leadership**: two large cards (Director, CEO) and eight head cards, flip cards implemented accessibly (the back face inert while hidden; one `button` that toggles; no heading inside the button; back text scrolls instead of clipping at 2 columns).
11. **Organogram** (appendix G): wheel with 8 unit buttons, hub, Director pill, spokes; detail panel with avatar, role, head, "N people in {unit}", named members, headcount box; filter chips update the wheel and mark non-matching units `aria-disabled`; arrow-key navigation around the wheel; initial selection consistent with the dot map; spoke flow and hub spin removed or paused and off under reduced motion; responsive from 320 px (labels fit).
12. **Everyone at CEMS**: dot grid computed from `units` + `people` (shared people counted once), leaders list including the Director, caption text from data, 24 columns (18 at 520px), dots `aria-hidden` with a text summary alternative.
13. **Join us** CTA to `/careers`; rename the nav CTA ("Download profile") to something true, or supply a real company profile PDF from the CMS.

### Careers (`/careers`)
14. **Careers page** from `jobs` (open jobs list with title, business, location, type, description, closing date) + general application. Zero open jobs shows an honest message and the general application form; closed jobs disappear automatically after `closes`; each job has its own anchor/detail section; page uses `careers-page` global copy.

## Files touched
`src/actions/*`, `src/lib/email/*` (templates), `src/lib/rate-limit.ts`, `src/lib/turnstile.ts`, `src/collections/Enquiries.ts`, `Applications.ts`, `src/components/contact/*`, `src/components/team/*`, `src/components/careers/*`, route files, tests.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] **End-to-end delivery:** submitting each business option on the live preview delivers the notification to the configured inbox within 60 seconds (timestamps recorded), with correct subject, reply-to and all fields; the sender receives the auto-reply; both statuses are stored on the record. Demonstrated for Energy, MEP, O&M, Poultry, Florid (hotel inbox) and "Not sure" (shared inbox).
- [ ] The success message never asks the user to email or call as a substitute; the failure path (simulate Resend down) still stores the enquiry, retries, alerts admins and shows an honest message.
- [ ] Bots: missing/invalid Turnstile token, honeypot filled, header-injection payloads, 6th request in 10 minutes from one IP, and 4th in an hour from one email are all rejected with the correct behaviour (automated tests).
- [ ] Server validation matches client validation; submitting with JS disabled works (progressive enhancement); every input has a `name`; consent cannot be bypassed; double-click does not create duplicates.
- [ ] Hotel form: invalid date ranges are rejected on client and server; the Phase 6 hotel form submits through the real action; the enquiry reaches the hotel inbox.
- [ ] Careers: PDF over 5 MB, non-PDF with a `.pdf` name, and an empty file are rejected on the server; a valid CV is stored privately; admin can open it only when logged in; the notification contains no attachment, only an authenticated link.
- [ ] Prefill works from the solar estimator and package CTAs and cannot inject HTML.
- [ ] Contact page, Team and Careers match the prototype at four widths; no overflow with long names, long titles and 3x-length messages; flip cards have no clipped text at 320 px.
- [ ] Organogram: every unit and the filter chips operable by keyboard; panel content correct for all 8 units including the two shared people; counts equal data (compute 325 or the CEMS-confirmed number); initial state consistent.
- [ ] Dot map totals equal the sum of unit sizes with shared people counted once (unit test).
- [ ] Contact data (phone, email, address, social) comes from settings only; social links are exactly LinkedIn, Facebook, Instagram.
- [ ] Privacy: the form links to `/privacy`; enquiry and application data retention is configured; no personal data appears in logs, analytics events or URLs.
- [ ] `pnpm test:e2e` covers: valid submit per business, each validation error, honeypot, rate limit, file upload cases, hotel date rules, flip card keyboard, organogram selection, FAQ expand, careers empty and non-empty states. Email checks use a test inbox or Resend test mode in CI plus one real manual delivery check recorded in `docs/email-delivery-test.md`.
- [ ] Lighthouse mobile 90+ on `/contact`, `/team`, `/careers`.

## Verification
Manual real-inbox delivery test per business; `pnpm test:int && pnpm test:e2e`; keyboard-only run; screen reader pass on form errors and organogram.

## Out of scope
Analytics events (Phase 9), final per-business inbox addresses if CEMS has not supplied them (shared inbox is used until then; tracked in README §5).
