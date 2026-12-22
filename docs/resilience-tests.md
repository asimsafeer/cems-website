# Resilience and load tests (Phase 10, task 4)

Run these on **staging** (a Vercel preview or a copy of production data), never on production. Record results in the table at the end.

## Load
`k6 run -e BASE_URL=https://<staging> scripts/load/k6-smoke.js` (50 virtual users for about 3 minutes across the key pages, a few form posts). Pass: under 1% failed requests, page responses at the 95th percentile under 800 ms, no 5xx from the form endpoint. Pages are static so most requests never touch the database.

## Rate limiting still protects the forms
Send 6 enquiries in 10 minutes from one address: the 6th is refused with the friendly message (Phase 8 tests cover this: `tests/int/enquiry.pipeline.int.spec.ts`). Repeat from the staging URL after any change to the proxy or headers.

## Failure drills
| Drill | How | Expected | Result |
|---|---|---|---|
| Neon cold start | Suspend the staging branch's compute (or wait for auto-suspend), load a page that is not cached, then submit a form | First request is slower (about 1 second), no error. Cached pages are served without the database. | |
| Resend outage | Set `RESEND_API_KEY` to an invalid value on staging, submit an enquiry | The enquiry is saved, the visitor sees success with a reference, the dashboard lists it under failed emails, the job retries. Locally: `EMAIL_CAPTURE=fail` simulates it (`tests/int/enquiry.pipeline.int.spec.ts`). | |
| R2 outage | Point `R2_PUBLIC_URL` at an unreachable host on staging | Pages render with missing images, text and forms still work | |
| Database unreachable | Wrong `DATABASE_URI` on a staging deployment | Pages already generated keep serving (stale); the admin and new pages fail with the plain error page, no stack trace | |
| Turnstile unreachable | Block `challenges.cloudflare.com` in the browser | The form explains it cannot verify and offers a retry; nothing is sent | |
