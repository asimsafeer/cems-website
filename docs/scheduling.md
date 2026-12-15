# Scheduled publishing

Businesses, projects, case studies, documents, people, recognitions, reviews, jobs and every page global (Home, About, Team, Contact, Projects, Careers, Privacy) can be published on a date. In the admin, open the document, use the arrow next to **Publish**, choose **Publish at**, and pick a date and time.

## How it works

Payload 3.96 queues a `schedulePublish` job for the chosen time. The queue only runs when something calls `/api/payload-jobs/run`. On Vercel that is a cron job declared in `vercel.json`:

```json
{ "crons": [{ "path": "/api/payload-jobs/run", "schedule": "0 0 * * *" }] }
```

Vercel sends `Authorization: Bearer $CRON_SECRET`; `payload.config.ts` accepts that header (or a signed-in user) and refuses everyone else.

## The publish time is only as exact as the cron

| Vercel plan | Smallest cron interval | What "Publish at" really means |
| --- | --- | --- |
| Hobby (what we use now) | once a day | Published at the next daily run after the chosen time, so up to 24 hours late |
| Pro | once a minute | Choose the interval below |

**To get hourly publishing on Pro**, change the schedule in `vercel.json` to `"0 * * * *"` (top of every hour) and redeploy. Do not change it while the project is on Hobby: Vercel rejects cron schedules more frequent than daily on Hobby and the deployment fails.

Until then, tell editors: a scheduled item goes live at the next daily run, or press **Publish** to publish immediately.

## Checking that it ran

- The Payload admin has a **Payload Jobs** collection (Settings) listing queued and completed jobs.
- After a run, the revalidation hooks refresh the affected pages, as for any other publish (see `docs/revalidation.md`).
