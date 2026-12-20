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

## Careers applications and CVs

The Careers page (`/careers`) lists the open jobs and has one application form for a listed job or a general application. It is rendered per visit (the form carries the signed token).

**Open jobs.** A job shows while "Open for applications" is ticked and its closing date has not passed (a job that closes today stays all day). The cached list is renewed at least hourly, and a server check refuses an application for a job that has closed in the meantime. Each job has its own anchor (`/careers#job-12`), a closing date and a full description; "Apply for this role" chooses the job in the form (`/careers?job=12` does the same). With no open jobs the page shows the "no open positions" text from the Careers page settings and the general application.

**The CV.** PDF only, 5 MB at most. Checked three times: in the browser (type and size), when the file is stored, and again by the server when the application is sent, which reads the file's real size and type from storage and its first bytes (`%PDF-`). A file named `.pdf` that is not a PDF is refused and deleted.
- **With scripts** the browser asks `/careers/upload-url` for a signed ten-minute link (needs the signed form token and the upload rate limit, 10 per 10 minutes) and sends the file straight to private storage, so the platform's request-size limit never applies. Only a signed key goes with the form.
- **Without scripts** the file travels in the form itself (the action accepts 6 MB). Vercel's own request limit is about 4.5 MB, so a very large file may be refused by the platform before it reaches the site; the form says the file must be a PDF of 5 MB or less.
- **Storage is private.** Set `R2_PRIVATE_BUCKET` to a bucket that has **no public domain**, with a CORS rule that allows `PUT` from the site's address. If it is empty the CV goes to `R2_BUCKET` under a random key (`cv/<uuid>.pdf`), which is unguessable but sits in a bucket that is served publicly: use a separate bucket in production. `CV_CAPTURE=1` (CI and local only) keeps files in memory instead; it is refused on production.
- Nobody opens a CV by a public link. In the admin the application page shows "Open the CV", which goes through `/applications/<id>/cv`: it needs an admin or viewer sign-in and redirects to a link that works for one minute.

**What happens next.** Same pipeline as the enquiries (honeypot, Turnstile or the form token, the same rate limits, a reference such as `CEMS-JOB-7K4Q9X`, double-click protection), saved in `applications` with consent and its time. The team email goes to **Site settings, "Address for job applications"** (the main address if empty), with the applicant as reply-to and **no attachment**: it holds the details and a link to the application in the admin (sign-in required). The applicant gets a confirmation from the verified domain, with the wording from Careers page, "Confirmation email wording". Delivery uses the same retry job and the admin alert. If the record cannot be saved, the stored file is deleted.

**Admin.** Applications list with status (new, shortlisted, interview, rejected, hired), notes, search by reference, name, email or job, and "Download CSV" (no CV details). Everything the applicant sent is read-only.

**Retention.** The nightly job also deletes applications past the retention period together with their CV files, and CV files that were uploaded but never sent with a form (older than two days).

## The Team page

`/team` is built from the Units and People lists and the Team page settings. Nothing is typed twice: the leader and unit counts follow the data, and "Everyone at CEMS" counts one dot per distinct person, so someone who is in two units is one dot that lights for both. The headcount shown in the hero is the confirmed figure (decision D7), while the dot map shows the computed number; if they differ, the page tells the truth in each place. A photo shows only when the person's consent is recorded.
