# Enquiry forms and email (Phase 8)

How the Contact form and the hotel form work, what they store, and what to check when something does not arrive.

## What happens when someone sends a form

1. **Checks in the browser.** The same rules as the server (`src/lib/enquiry/schema.ts`): name 2 to 100, email valid and up to 254, phone optional (digits, spaces, `+ ( ) - .`), message 5 to 5,000, consent ticked. Errors are tied to their field and clear when it is fixed.
2. **Checks on the server** (`src/lib/enquiry/pipeline.ts`), in this order:
   - A filled hidden field (the honeypot) looks like a success and stores nothing. A line without personal data is logged.
   - The same email and message within 60 seconds returns the first reference instead of saving again (double clicks).
   - **Turnstile** (with scripts) or the **signed form token** (without scripts). A request that carries `js=1` must have a valid Turnstile token. A request without it must carry the token the server put in the form at least 3 seconds earlier (and less than 2 hours earlier), and gets the tighter limit below.
   - **Rate limits** in the `rate-limits` collection (counters, one atomic upsert each): 5 per 10 minutes per address, 2 per 10 minutes for the no-script path, 3 per hour per email. Addresses and emails are stored only as salted hashes.
3. **Saved** in `enquiries` with a reference such as `CEMS-7K4Q9X`, the wording the visitor agreed to and when, a one-way hash of the address and the browser string. Nothing else about the visitor is kept.
4. **Emails** are sent after the visitor has their answer. The team notification goes to the business inbox (`businesses[].contactEmail`, then Site settings email; Florid uses its hotel inbox first; "Not sure" uses the shared inbox), with the sender as reply-to and the subject from Contact page, Guidance. The auto-reply goes to the sender from `EMAIL_FROM`. Both statuses are saved on the enquiry.
5. **If sending fails** the visitor still sees the success message and reference: the enquiry is saved and a retry job (`sendSubmissionEmails`, 3 tries, growing gaps) is on the queue. After the last failure the admins get an email (Site settings, "Address for delivery alerts") and the dashboard lists the enquiry under "Enquiries whose emails did not go out".

**The hotel form needs scripts.** The Florid page is cached and the form fills in its package from the address in the browser, so it is drawn by the browser. Without scripts the page shows the hotel's phone and email cards but not the form. The Contact form (rendered per visit) does work without scripts.

## Retries need a cron that runs often

The queue runs when Vercel Cron calls `/api/payload-jobs/run` (`vercel.json`). On the **Hobby** plan that is once a day, so a retry can be a day late. On **Pro** change the schedule to every few minutes (README decision D16). The first delivery attempt does not wait for the cron.

## Retention

Site settings, "Keep enquiries and applications for (months)" (24 by default). The job `purgeOldSubmissions` deletes older enquiries every night (scheduled through `/api/payload-jobs/handle-schedules`, also in `vercel.json`) and clears expired rate-limit counters.

## Environment

| Variable | Purpose |
| --- | --- |
| `IP_HASH_SALT` | Salt for the one-way hashes. Keep it the same across deploys; changing it only resets the rate limits. |
| `EMAIL_CAPTURE` | **CI and local only.** `1` skips sending and records success; `fail` simulates Resend being down. In capture mode an address ending `@fail.invalid` also simulates a failure. The server refuses to start sending when it is set on a production deployment. |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare keys. The site key is passed to the form from the server; there is no `NEXT_PUBLIC_` copy. CI uses Cloudflare's published test keys. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend. `EMAIL_FROM` must be on a domain verified in Resend. |

## Admin

- **Enquiries** list: filter with the list filters, search by reference, name, email or message. Only status and notes can be edited; everything the visitor sent is read-only, even through the API.
- **Download CSV** above the list (filter by business, status and dates). Admins and viewers only. Cells that start with `= + - @` are prefixed with an apostrophe so a spreadsheet does not run them.
- Statuses: new, in progress, replied, closed, spam.

## Checking by hand

Use `docs/email-delivery-test.md`. In short: send one enquiry per business from the live site with a real inbox as the sender, and write down the time it was sent, the time the team email arrived, the subject, the reply-to, and whether the auto-reply arrived.

## Not built yet

Careers applications and CV upload (Phase 8, second part), the Team page (third part).
