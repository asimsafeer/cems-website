# Runbook

For the developer or whoever looks after the site. Plain steps, in the order you would need them.

## Where things live
| What | Where | Notes |
|---|---|---|
| Website and admin | Vercel project `cems-site` (Hobby plan on 2026-12-22; crons run once a day, so `.github/workflows/jobs-runner.yml` calls the job endpoints every 10 minutes) | Builds run `payload migrate` then `next build` (`vercel.json`) |
| Database | Neon Postgres | Pooled URL for the site, direct URL for migrations |
| Images and PDFs | Cloudflare R2 bucket behind a public media domain | |
| Email | Resend (sending domain with SPF, DKIM, DMARC) | Free tier 100 emails a day |
| Spam check | Cloudflare Turnstile widget for the live domain | |
| Code | GitHub repository, `main` deploys to production | Pull requests get preview deployments |

Ownership and renewal dates: `docs/handover.md`. Variables: `docs/production-config.md`.

## Deploy
Merge to `main`; Vercel builds and deploys. The build fails (and the old version keeps serving) if a migration, type check or build step fails.

## Roll back a deployment
1. Vercel dashboard, Deployments, pick the last good production deployment, **Promote to Production** (or "Instant Rollback"). Takes seconds; no rebuild.
2. If the bad deployment included a database migration, see below before promoting: the old code must still work with the new schema. Migrations here only add or relax things unless a note says otherwise, so the previous deployment normally keeps working.

## Roll back a migration
1. Take a restore point first: Neon console, create a branch from now (instant, free).
2. Run the down step of the one migration locally against the **direct** URL: `pnpm payload migrate:down` (one batch back). Never edit a migration that has run in production; add a new one.
3. Redeploy the matching earlier commit (or promote the earlier deployment).
4. If data was lost, restore from the Neon branch or a point in time (next section).

## Restore the database (Neon point in time)
Rehearse this once before launch and write the time it took in `docs/launch-checklist.md`.
1. Neon console, project, **Restore** (history window depends on the plan; Launch plan keeps 7 days). Choose a time just before the problem.
2. Prefer **restore to a new branch** first, check it (`pnpm check:launch` with that branch's URL; open a few records), then either promote that branch to primary (update `DATABASE_URI` and `DATABASE_URI_UNPOOLED` in Vercel, redeploy) or restore in place.
3. After a restore, revalidate pages: admin, save the Home global once, or redeploy.
4. Scratch drill: create a branch, delete a few rows on the branch, restore the branch to 5 minutes ago, confirm the rows are back. Note the clock time.

## Restore images and documents (R2)
- Turn on **object versioning** for the bucket (R2 dashboard, bucket, Settings) so an overwritten or deleted file can be recovered; or keep a nightly copy to a second bucket with `rclone sync r2:cems-media r2:cems-media-backup` (a scheduled GitHub Action or any machine; keys with write access to the backup bucket only).
- Restore one file: copy it back from the backup bucket (or the previous version) with the same key.

## Monitoring and alerts (set up before launch)
| What | Tool | Alert to |
|---|---|---|
| Site up: `/`, `/contact` | Uptime monitor (UptimeRobot or Better Stack, 1 minute) | developer and CEMS contact |
| Form endpoint up: a GET of `/contact` plus the Turnstile script | same | same |
| Error rate | Vercel Observability alerts or a log drain | developer |
| Failed enquiry emails | The admin dashboard **Needs attention** widget lists enquiries whose emails failed; Resend webhook or daily digest to the developer | developer |
| Search | Google Search Console (coverage, sitemap) and Vercel Analytics | developer |
Trigger a test alert for each (pause the monitor target, or send a failing request) and record that it arrived.

## Common problems
- **An enquiry did not arrive.** Admin, Enquiries: the record is always saved. Check its notification status and the reason; the job retries three times. If Resend is down, wait or answer the sender directly.
- **A page shows old content.** Saving in the admin revalidates it. If not, redeploy, or open the admin and save the document again. Redirect changes take up to 30 seconds.
- **Cannot sign in.** Five wrong passwords lock the account for 10 minutes. An admin can reset a password in Users.
- **Images missing.** Check R2 and `R2_PUBLIC_URL`; the page itself still works.
- **Build fails on Vercel.** Read the log; the common causes are a missing variable (the message names it) or a migration error.

## Resilience (how it behaves when a service is down)
See `docs/resilience-tests.md`.
